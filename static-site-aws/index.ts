import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";
import * as path from "path";
import * as fs from "fs";

const config = new pulumi.Config();
const siteDir = config.get("siteDir") || "www";

// S3 bucket configured for static website hosting
const bucket = new aws.s3.Bucket("siteBucket", {
    acl: "public-read",
    website: {
        indexDocument: "index.html",
        errorDocument: "404.html",
    },
    tags: {
        Project: pulumi.getProject(),
        Stack: pulumi.getStack(),
    },
});

// Allow public access (required for website hosting)
const publicAccessBlock = new aws.s3.BucketPublicAccessBlock("sitePublicAccessBlock", {
    bucket: bucket.id,
    blockPublicAcls: false,
    ignorePublicAcls: false,
    blockPublicPolicy: false,
    restrictPublicBuckets: false,
});

// Public read bucket policy
const bucketPolicy = new aws.s3.BucketPolicy("siteBucketPolicy", {
    bucket: bucket.id,
    policy: pulumi.all([bucket.arn, publicAccessBlock.id]).apply(([arn]) => JSON.stringify({
        Version: "2012-10-17",
        Statement: [
            {
                Sid: "PublicReadGetObject",
                Effect: "Allow",
                Principal: "*",
                Action: ["s3:GetObject"],
                Resource: [`${arn}/*`],
            },
        ],
    })),
});

// Upload site files
const sitePath = path.join(process.cwd(), siteDir);
for (const file of fs.readdirSync(sitePath)) {
    const filePath = path.join(sitePath, file);
    if (fs.statSync(filePath).isFile()) {
        new aws.s3.BucketObject(file, {
            bucket: bucket.id,
            source: new pulumi.asset.FileAsset(filePath),
            contentType: file.endsWith(".html") ? "text/html" : undefined,
            acl: "public-read",
        }, { dependsOn: [bucketPolicy] });
    }
}

export const bucketName = bucket.bucket;
export const websiteUrl = bucket.websiteEndpoint;
