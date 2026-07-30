# Amazon Bedrock activation gate

Amazon Titan Text Embeddings V2 is coded into Bounded Memory Core but remains
disabled. This document records the verified price, minimum permission, and
explicit approval boundary for the first paid call.

## Current facts checked on 2026-07-30

- Model ID: `amazon.titan-embed-text-v2:0`
- Region: `us-east-1`
- Output used by the prototype: 256 normalized floating-point dimensions
- On-demand price: USD 0.00002 per 1,000 input tokens
- Equivalent price: USD 0.02 per 1 million input tokens
- Maximum model input: 8,192 tokens or 50,000 characters
- Amazon foundation-model access is enabled by default when the caller has the
  correct IAM permission.

The live AWS Price List offer for Amazon Bedrock in `us-east-1` was last
modified on 2026-07-23 when checked. Its Titan V2 on-demand SKU described the
same USD 0.00002 per 1,000-token rate.

## Least-privilege permission

The runtime role needs only `bedrock:InvokeModel` against this one foundation
model:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "InvokeOnlyTitanTextEmbeddingsV2",
      "Effect": "Allow",
      "Action": "bedrock:InvokeModel",
      "Resource": "arn:aws:bedrock:us-east-1::foundation-model/amazon.titan-embed-text-v2:0"
    }
  ]
}
```

The reusable policy file is
`../infra/iam/titan-text-embeddings-v2-invoke.json`.

The role does not need:

- `bedrock:*`;
- `bedrock:InvokeModelWithResponseStream`;
- Bedrock management or provisioning permissions;
- AWS Marketplace subscription permissions, because Titan is an Amazon model;
- access to any other foundation model.

## First paid-call boundary

No call may be made until Raiden explicitly approves this exact fixture:

- one `InvokeModel` request;
- one fictional, non-personal input shorter than 1,000 tokens;
- 256 normalized dimensions;
- `us-east-1`;
- maximum model charge at the published rate: USD 0.00002;
- no database migration or bulk re-embedding;
- stop after the response is validated, whether it succeeds or fails.

Approval for this single call does not authorize ongoing Bedrock use, bulk
embedding, agent reasoning, or deployment.

## References

- [Amazon Bedrock pricing](https://aws.amazon.com/bedrock/pricing/)
- [Titan Text Embeddings V2 model card](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-titan-text-embeddings-v2.html)
- [Titan embedding request and dimension documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/titan-embedding-models.html)
- [Amazon Bedrock IAM policy examples](https://docs.aws.amazon.com/bedrock/latest/userguide/security_iam_id-based-policy-examples.html)
- [Amazon Bedrock model access](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html)
