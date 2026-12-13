import {S3Client} from "@aws-sdk/client-s3"
import config from "../config";

 const s3Clint = new S3Client({
    region: `${config.aws.region}`,
    credentials:{
        accessKeyId :`${config.aws.accessKeyId}`,
        secretAccessKey :`${config.aws.secretAccessKey}`
    }
})


export default s3Clint 
