import { S3Client, PutBucketPolicyCommand } from '@aws-sdk/client-s3';

const client = new S3Client({
  region: 'us-east-1',
  endpoint: 'http://localhost:9000',
  forcePathStyle: true,
  credentials: {
    accessKeyId: 'minioadmin',
    secretAccessKey: 'minioadmin',
  },
});

const bucketName = 'flats-images';

// A Política de Segurança Padrão da AWS S3 para leitura pública
const readOnlyPolicy = {
  Version: "2012-10-17",
  Statement: [
    {
      Sid: "PublicReadGetObject",
      Effect: "Allow",
      Principal: "*", // Qualquer pessoa (anónimo)
      Action: ["s3:GetObject"], // Pode ler ficheiros
      Resource: [`arn:aws:s3:::${bucketName}/*`] // Em todos os ficheiros do bucket
    }
  ]
};

async function run() {
  try {
    const command = new PutBucketPolicyCommand({
      Bucket: bucketName,
      Policy: JSON.stringify(readOnlyPolicy),
    });

    await client.send(command);
    console.log(`[SUCESSO] O bucket '${bucketName}' agora é 100% público para leitura!`);
  } catch (error) {
    console.error('[ERRO] Falha ao alterar a política:', error);
  }
}

run();