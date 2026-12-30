# Adaption integration readiness and next steps

The current training run's completion and deployability are **not verified**.
No new training, inference spend, endpoint or credential was created in this
change. Existing public web and Android builds continue to use local Q&A.

1. Open [AutoScientist](https://adaptionlabs.ai/app), inspect the existing
   agriculture training run, completion status, evaluation and download option.
   The [official quickstart](https://docs.adaptionlabs.ai/autoscientist-quickstart)
   shows a completed run and downloadable checkpoint. Do not assume a downloaded
   checkpoint is already a deployed inference model.
2. If the model is listed for inference, record the non-secret served model ID
   and exact HTTPS chat-completions endpoint. The
   [chat completions reference](https://docs.adaptionlabs.ai/api/resources/chat/subresources/completions/methods/create)
   documents a model ID from the model listing and an OpenAI-compatible request.
   Do not substitute an unrelated model and label it as the trained Agri Dost model.
3. If only downloadable model weights or a LoRA adapter are available, select
   a compatible host capable of serving the actual base model and checkpoint.
   A 70B model may require substantial hardware; obtain explicit cost approval
   before any spending. Evaluate Hindi/Hinglish quality and agriculture safety.
4. Configure the existing backend with the actual endpoint/model and key
   in **server-only secret storage**, never the browser or repository. Set
   an allowed origin and strict request/credit cap. For public hosting enforce
   authentication or another access-control mechanism plus provider-side
   spend controls; CORS is not authentication.
5. Run a single authorized inference evaluation; confirm model identity,
   correct grounding, Hindi output, and uncertain-question behavior. Deploy
   the HTTPS backend only after validation and then set its public URL in
   `api-config.js`. Do not include secrets in the Android build.

See the provider's [ChatGPT/Codex integration guide](https://docs.adaptionlabs.ai/tools/codex/)
if you want to connect the account privately. The local proxy and front end
are tested with simulated responses only; live model access is still pending.
