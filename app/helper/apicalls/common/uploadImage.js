import { S3 } from "aws-sdk";

const s3 = new S3({
  region: "ap-south-1",
  accessKeyId: process.env.NEXT_PUBLIC_URL_AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.NEXT_PUBLIC_URL_AWS_SECRET_ACCESS_KEY,
});

export function uploadFileToS3(file) {
  return new Promise((resolve, reject) => {
    const folderPath = `Profile/${file.name}`;

    const params = {
      Bucket: "dev-application-medsy-s3",
      Key: folderPath,
      Body: file,
      ContentType: file.type,
    };

    s3.upload(params, (err, data) => {
      if (err) {
        console.log(err);
        reject(err);
      } else {
        resolve(data.Location);
      }
    });
  });
}
