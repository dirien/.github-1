import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";
import * as path from "path";

const siteDir = path.join(__dirname, "www");

const siteBucket = new aws.s3.Bucket("siteBucket", {
    forceDestroy: true,
    tags: {
        Project: "aws-static-website",
        ManagedBy: "Pulumi",
    },
});

const publicAccessBlock = new aws.s3.BucketPublicAccessBlock("sitePublicAccessBlock", {
    bucket: siteBucket.id,
    blockPublicAcls: false,
    ignorePublicAcls: false,
    blockPublicPolicy: false,
    restrictPublicBuckets: false,
});

const websiteConfig = new aws.s3.BucketWebsiteConfigurationV2("siteWebsiteConfig", {
    bucket: siteBucket.id,
    indexDocument: {
        suffix: "index.html",
    },
    errorDocument: {
        key: "error.html",
    },
});

const bucketPolicy = new aws.s3.BucketPolicy("siteBucketPolicy", {
    bucket: siteBucket.id,
    policy: pulumi.all([siteBucket.arn, siteBucket.id]).apply(([arn, bucketName]) =>
        JSON.stringify({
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
        })
    ),
}, { dependsOn: publicAccessBlock });

const indexObject = new aws.s3.BucketObject("indexObject", {
    bucket: siteBucket.id,
    key: "index.html",
    source: new pulumi.asset.FileAsset(path.join(siteDir, "index.html")),
    contentType: "text/html",
});

const errorObject = new aws.s3.BucketObject("errorObject", {
    bucket: siteBucket.id,
    key: "error.html",
    source: new pulumi.asset.FileAsset(path.join(siteDir, "error.html")),
    contentType: "text/html",
});

export const bucketName = siteBucket.id;
export const websiteEndpoint = websiteConfig.websiteEndpoint;
export const websiteUrl = pulumi.interpolate`http://${websiteConfig.websiteEndpoint}`;
