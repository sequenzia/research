import type { Drawing } from "./plates";

type Source = [label: string, url: string];

export const formats = { study: "Study", "deep-dive": "Deep Dive" } as const;
type Format = keyof typeof formats;

export const programs = {
  "software-factories": "Software factories",
  "agent-platforms": "Agent platforms",
  "fine-tuning": "Fine-tuning",
  "autonomous-research": "Autonomous Research",
} as const;

// Studies and Deep Dives review public sources, so no entry can claim a first-hand basis.
export const bases = { reported: "Reported", interpreted: "Interpreted", recomputed: "Recomputed" } as const;
type Basis = keyof typeof bases;

// What the agents did, what the owner did and what was checked, in the owner's voice.
type Credits = { agents: string; owner: string; checked: string };

export type Study = {
  id: string;
  slug: string;
  format: Format;
  program: keyof typeof programs;
  art: Exclude<Drawing, "map" | "compact" | "codex-routes" | "factory-flow" | "tuning-signals">;
  title: string;
  summary: string;
  tags: string[];
  credits: Credits;
  basis: [Basis, ...Basis[]];
  reviewed: string;
  minutes: number;
  question: string;
  finding: string;
  outline: string[];
  caption: string;
  sources: [Source, ...Source[]];
};

// Retired IDs stay reserved. A browser may still hold a bookmark under one, and a thread may still use it.
export const retiredIds = ["sr-002", "sr-003", "sr-004"];

// Explicit publication list. IDs belong to discussions and bookmarks and never change with a slug.
export const studies: Study[] = [
  {
    id: "sr-006", slug: "fine-tuning-open-weight-models", format: "deep-dive", program: "fine-tuning", art: "tuning",
    title: "Fine-tuning open-weight models",
    summary: "An engineering guide to choosing a checkpoint, adapting its weights and testing whether the deployed model performs better.",
    tags: ["Fine-tuning", "Evaluation"],
    credits: {
      agents: "AI agents gathered the public sources, wrote the draft and revised it after the checks.",
      owner: "I chose the question, directed the research and approved the published text.",
      checked: "Three agents that did not write the draft checked 295 claims against the cited papers, model cards and documentation, and rebuilt every calculation. They found 11 claims no source supported and 46 that needed narrowing, including the key finding. Two more agents checked the revision and found 14 claims still too broad, most of them introduced by the corrections. The check covered material claims, not every sentence.",
    },
    basis: ["reported", "interpreted", "recomputed"],
    reviewed: "December 17, 2026", minutes: 37,
    question: "When is fine-tuning an open-weight model worth it, and how do you test that the tuned model is better?",
    finding: "Start with the failure you can measure. For a tool-using assistant that sees the right evidence but repeatedly makes the wrong call, I would start with supervised fine-tuning, with LoRA on all linear layers of a dense instruction model, and keep the strongest untuned system as the control. In the one controlled study I found (Laskar et al., Qwen3 only, exact-match tool calls), LoRA SFT had the best in-distribution score in 15 of 18 settings.",
    outline: [
      "Three decisions that change the experiment",
      "Choose the training signal",
      "What tool-calling experiments show",
      "Count the weights you actually train",
      "Hybrid attention changes the recipe",
      "Sparse compute, large checkpoints",
      "When the target is multimodal",
      "When LoRA gives up quality",
      "How low precision changes training",
      "Build a dataset that isolates the skill",
      "Debug the loss before the model",
      "Use the right kind of feedback",
      "What GRPO learns from a group",
      "The rollout is part of the trainer",
      "Let the teacher see student mistakes",
      "How model builders combine stages",
      "Pick a stack for the experiment",
      "Distributed and online training stacks",
      "Estimate memory before buying time",
      "Match parallelism to the bottleneck",
      "Pilot a tool-using ML assistant",
      "Evaluate the agent that will ship",
      "Release an auditable model",
      "Does GRPO transfer better than SFT?",
    ],
    caption: "Choosing a first intervention from the observed failure. Missing current facts call for retrieval and malformed output for constrained decoding. Both leave the weights unchanged, and NVIDIA’s guide advises trying such fixes before training. The other five failures call for training, each with its own signal: a repeated procedural error needs demonstrations for SFT, a choice between two valid answers needs preference pairs for DPO, a testable outcome needs verifiable rewards for RLVR, an expensive teacher that consistently solves the task enables distillation, and specialized language needs a large domain corpus for continued pretraining.",
    sources: [
      ["NVIDIA — Why Open Models Matter, and When Should Teams Customize Them", "https://huggingface.co/blog/nvidia/how-to-fine-tune-open-models"],
      ["Hugging Face Transformers v5.27.0 — Qwen3.5", "https://huggingface.co/docs/transformers/v5.27.0/en/model_doc/qwen3_5"],
      ["Thinking Machines Lab — On-Policy Distillation", "https://thinkingmachines.ai/blog/on-policy-distillation/"],
      ["Ai2 — Olmo 3: Charting a path through the model flow", "https://allenai.org/blog/olmo3"],
      ["Qwen — Qwen3-8B model card at revision b968826", "https://huggingface.co/Qwen/Qwen3-8B/blob/b968826d9c46dd6066d109eabc6255188de91218/README.md"],
      ["Qwen — Qwen3.8-27B model card", "https://huggingface.co/Qwen/Qwen3.8-27B"],
      ["Laskar, Fu and Bhushan TN — SFT or RL for Tool-Calling Agents?, REALM 2026, Table 2 and appendices (PDF)", "https://aclanthology.org/2026.realm-1.90.pdf"],
      ["Qwen — Qwen3-8B config.json at revision b968826", "https://huggingface.co/Qwen/Qwen3-8B/blob/b968826d9c46dd6066d109eabc6255188de91218/config.json"],
      ["Hu et al. — LoRA: Low-Rank Adaptation of Large Language Models, v2", "https://arxiv.org/abs/2106.09685v2"],
      ["Thinking Machines Lab — LoRA Without Regret", "https://thinkingmachines.ai/blog/lora/"],
      ["Google — Gemma 4 31B-it model card", "https://huggingface.co/google/gemma-4-31B-it"],
      ["Hugging Face — Welcome Gemma 4", "https://huggingface.co/blog/gemma4"],
      ["NVIDIA — Nemotron 3.5 Super VL 120B-A12B Base model card", "https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-Base-BF16"],
      ["DeepSeek — DeepSeek-V4-Flash model card", "https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash"],
      ["Moonshot AI — Kimi K3.1 Pro model card", "https://huggingface.co/moonshotai/Kimi-K3.1-Pro"],
      ["Hugging Face TRL v1.20.0 — SFT Trainer", "https://huggingface.co/docs/trl/v1.20.0/en/sft_trainer"],
      ["Hugging Face PEFT v0.22.0 — LoRA reference", "https://huggingface.co/docs/peft/v0.22.0/package_reference/lora"],
      ["Qwen — Qwen3.5-35B-A3B-Base model card", "https://huggingface.co/Qwen/Qwen3.5-35B-A3B-Base/blob/main/README.md"],
      ["Ai2 — Training the next Olmo with Google Cloud TPUs", "https://huggingface.co/blog/allenai/google-cloud-neurips"],
      ["Hugging Face smol course — Fine-Tuning VLMs", "https://huggingface.co/learn/smol-course/unit3/3"],
      ["Hugging Face Diffusers v0.43.0 — LoRA training", "https://huggingface.co/docs/diffusers/v0.43.0/training/lora"],
      ["Nie et al. — Large Language Diffusion Models, v1", "https://arxiv.org/html/2502.09992v1"],
      ["Sentence Transformers — Cross-Encoders", "https://www.sbert.net/examples/cross_encoder/applications/README.html"],
      ["Ai2 — SPECTER3 large model card", "https://huggingface.co/allenai/specter3-large"],
      ["Sentence Transformers — Loss Overview", "https://www.sbert.net/docs/sentence_transformer/loss_overview.html"],
      ["Biderman et al. — LoRA Learns Less and Forgets Less, v2", "https://arxiv.org/abs/2405.09673v2"],
      ["O’Neill et al. — Post-Training Science for Supervised Fine-Tuning, v1", "https://arxiv.org/html/2609.01244v1"],
      ["Hayou et al. — LoRA+: Efficient Low Rank Adaptation of Large Models, v2", "https://arxiv.org/abs/2402.12354v2"],
      ["Kalajdzievski — A Rank Stabilization Scaling Factor for Fine-Tuning with LoRA, v1", "https://arxiv.org/abs/2312.03732v1"],
      ["Liu et al. — DoRA: Weight-Decomposed Low-Rank Adaptation, v6", "https://arxiv.org/abs/2402.09353v6"],
      ["Meng et al. — PiSSA: Principal Singular Values and Singular Vectors Adaptation of Large Language Models, v4", "https://arxiv.org/abs/2404.02948v4"],
      ["Paischer et al. — Parameter Efficient Fine-tuning via Explained Variance Adaptation, v5", "https://arxiv.org/abs/2410.07170v5"],
      ["Li et al. — LoftQ: LoRA-Fine-Tuning-Aware Quantization for Large Language Models, v4", "https://arxiv.org/abs/2310.08659v4"],
      ["Hugging Face PEFT — Soft prompts", "https://huggingface.co/docs/peft/main/en/conceptual_guides/prompting"],
      ["Lester et al. — The Power of Scale for Parameter-Efficient Prompt Tuning, v2", "https://arxiv.org/abs/2104.08691v2"],
      ["Li and Liang — Prefix-Tuning: Optimizing Continuous Prompts for Generation, v1", "https://arxiv.org/abs/2101.00190v1"],
      ["Wijewardhana et al. — Which LoRA? An Empirical Study on the Effectiveness of LoRA Techniques During Multilingual Instruction Tuning, v1", "https://arxiv.org/abs/2606.10428v1"],
      ["Unsloth — Qwen3.5 Fine-tuning Guide", "https://unsloth.ai/docs/models/qwen3.5/fine-tune"],
      ["NVIDIA Transformer Engine — Using FP8 and FP4", "https://docs.nvidia.com/deeplearning/transformer-engine/examples/fp8_primer.html"],
      ["PyTorch torchao 0.17 — Fine-tuning with QAT, QLoRA and float8", "https://docs.pytorch.org/ao/0.17/eager_tutorials/finetuning.html"],
      ["Frantar et al. — GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers, v2", "https://arxiv.org/abs/2210.17323v2"],
      ["PyTorch torchao 0.17 — Quantization-Aware Training", "https://docs.pytorch.org/ao/0.17/workflows/qat.html"],
      ["Abbes et al. — Revisiting Replay and Gradient Alignment for Continual Pre-Training of Large Language Models, v1", "https://arxiv.org/abs/2508.01908v1"],
      ["NVIDIA — Nemotron 3 Super, Stage 1: Supervised Fine-Tuning", "https://docs.nvidia.com/nemotron/latest/nemotron/super3/sft.html"],
      ["Rafailov et al. — Direct Preference Optimization: Your Language Model is Secretly a Reward Model, v3", "https://arxiv.org/abs/2305.18290v3"],
      ["Hugging Face TRL v1.20.0 — DPO Trainer", "https://huggingface.co/docs/trl/v1.20.0/en/dpo_trainer"],
      ["Hugging Face TRL v1.20.0 — trainer/dpo_trainer.py", "https://github.com/huggingface/trl/blob/v1.20.0/trl/trainer/dpo_trainer.py"],
      ["Meng et al. — SimPO: Simple Preference Optimization with a Reference-Free Reward, v3", "https://arxiv.org/abs/2405.14734v3"],
      ["Hong et al. — ORPO: Monolithic Preference Optimization without Reference Model, v2", "https://arxiv.org/abs/2403.07691v2"],
      ["Ethayarajh et al. — KTO: Model Alignment as Prospect Theoretic Optimization, v5", "https://arxiv.org/abs/2402.01306v5"],
      ["Hugging Face TRL — PPO Trainer, main documentation", "https://huggingface.co/docs/trl/main/en/ppo_trainer"],
      ["Shao et al. — DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models, v3", "https://arxiv.org/abs/2402.03300v3"],
      ["Hugging Face TRL v1.20.0 — GRPO Trainer", "https://huggingface.co/docs/trl/v1.20.0/en/grpo_trainer"],
      ["Hugging Face TRL v1.20.0 — trainer/utils.py", "https://github.com/huggingface/trl/blob/v1.20.0/trl/trainer/utils.py"],
      ["Yu et al. — DAPO: An Open-Source LLM Reinforcement Learning System at Scale, v2", "https://arxiv.org/abs/2503.14476v2"],
      ["Zheng et al. — Group Sequence Policy Optimization, v2", "https://arxiv.org/abs/2507.18071v2"],
      ["Yue et al. — Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?, v5", "https://arxiv.org/abs/2504.13837v5"],
      ["Nguyen et al. — On the Primacy Bias in RLVR Training, v1", "https://arxiv.org/abs/2611.04061v1"],
      ["Zhang et al. — ProRL Agent: Rollout-as-a-Service for RL Training of Multi-Turn LLM Agents, v1", "https://arxiv.org/abs/2603.18815v1"],
      ["Hugging Face TRL v1.20.0 — Asynchronous GRPO Trainer", "https://huggingface.co/docs/trl/v1.20.0/en/async_grpo_trainer"],
      ["Zhou et al. — What Do Imperfect Verifiers Teach Models? Persistent Susceptibility to Reward Hacking, v1", "https://arxiv.org/abs/2612.10167v1"],
      ["Scalena et al. — What Makes a Good Rubric Reward? Reinforcement Learning for Coding Agents Beyond Correctness, v1", "https://arxiv.org/abs/2612.16829v1"],
      ["Helff et al. — LLMs Gaming Verifiers: RLVR can Lead to Reward Hacking, v1", "https://arxiv.org/abs/2604.15149v1"],
      ["Hinton et al. — Distilling the Knowledge in a Neural Network, v1", "https://arxiv.org/abs/1503.02531v1"],
      ["Agarwal et al. — On-Policy Distillation of Language Models: Learning from Self-Generated Mistakes, v3", "https://arxiv.org/abs/2306.13649v3"],
      ["Shenfeld et al. — Self-Distillation Enables Continual Learning, v2", "https://arxiv.org/abs/2601.19897v2"],
      ["Fu et al. — Revisiting On-Policy Distillation: Empirical Failure Modes and Simple Fixes, v2", "https://arxiv.org/abs/2603.25562v2"],
      ["DeepSeek-AI — DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence, v1", "https://arxiv.org/abs/2606.19348v1"],
      ["Trung et al. — M3OPD-Reasoner: An Open Recipe for Post-Training Multimodal Reasoning with Multi-Teacher On-Policy Distillation, v2", "https://arxiv.org/abs/2611.23034v2"],
      ["Lv et al. — Rethinking Reasoning Effort Training in Large Language Models, v2", "https://arxiv.org/abs/2611.32131v2"],
      ["Hugging Face TRL v1.20.0 — Distributing Training", "https://huggingface.co/docs/trl/v1.20.0/en/distributing_training"],
      ["Axolotl — Documentation", "https://docs.axolotl.ai/"],
      ["LlamaFactory — Repository", "https://github.com/hiyouga/LlamaFactory"],
      ["ModelScope — MS-SWIFT repository", "https://github.com/modelscope/ms-swift"],
      ["MLX LM — Repository", "https://github.com/ml-explore/mlx-lm"],
      ["MLX LM — Fine-Tuning with LoRA or QLoRA", "https://github.com/ml-explore/mlx-lm/blob/main/mlx_lm/LORA.md"],
      ["MaxText — Full fine-tuning on single-host TPUs", "https://maxtext.readthedocs.io/en/latest/tutorials/posttraining/full_finetuning.html"],
      ["Thinking Machines Lab — Tinker models and pricing", "https://tinker-docs.thinkingmachines.ai/tinker/models/models_and_pricing/"],
      ["Thinking Machines Lab — Tinker TrainingClient reference", "https://tinker-docs.thinkingmachines.ai/tinker/api-reference/trainingclient/"],
      ["verl — Repository and feature list", "https://github.com/verl-project/verl"],
      ["slime — Repository", "https://github.com/THUDM/slime"],
      ["NVIDIA NeMo RL — Features and Roadmap", "https://docs.nvidia.com/nemo/rl/latest/about/features.html"],
      ["OpenRLHF — README", "https://github.com/OpenRLHF/OpenRLHF/blob/main/README.md?plain=1"],
      ["PyTorch — TorchTitan repository", "https://github.com/pytorch/torchtitan"],
      ["DeepSpeed — ZeRO", "https://deepspeed.readthedocs.io/en/stable/zero3.html"],
      ["Hugging Face Transformers v4.57.0 — Model training anatomy", "https://huggingface.co/docs/transformers/v4.57.0/en/model_memory_anatomy"],
      ["Dettmers et al. — QLoRA: Efficient Finetuning of Quantized LLMs, v1", "https://arxiv.org/abs/2305.14314v1"],
      ["Hugging Face Transformers v4.57.0 — loss/loss_utils.py", "https://github.com/huggingface/transformers/blob/v4.57.0/src/transformers/loss/loss_utils.py"],
      ["Wijmans et al. — Cut Your Losses in Large-Vocabulary Language Models, v2", "https://arxiv.org/abs/2411.09009v2"],
      ["PyTorch 2.15 — torch.distributed.fsdp.fully_shard", "https://docs.pytorch.org/docs/2.15/distributed.fsdp.fully_shard.html"],
      ["NVIDIA Megatron Core — Parallelism Strategies Guide", "https://docs.nvidia.com/megatron/parallelism-guide"],
      ["Dao et al. — FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness, v2", "https://arxiv.org/abs/2205.14135v2"],
      ["NVIDIA Megatron Core 0.21.0 — transformer_config.py", "https://github.com/NVIDIA/Megatron-LM/blob/core_v0.21.0/megatron/core/transformer/transformer_config.py"],
      ["NVIDIA Megatron Core 0.20.1 — transformer_config.py", "https://github.com/NVIDIA/Megatron-LM/blob/core_v0.20.1/megatron/core/transformer/transformer_config.py"],
      ["Yao et al. — τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains, v1", "https://arxiv.org/abs/2406.12045v1"],
      ["Liang and Yang — Not Intruders, but Over-Amplified Directions: Rethinking Forgetting in LoRA and Full Fine-Tuning, v1", "https://arxiv.org/abs/2612.03595v1"],
      ["Miller — Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations, v1", "https://arxiv.org/abs/2411.00640v1"],
      ["vLLM v0.35.0 — LoRA Adapters", "https://docs.vllm.ai/en/v0.35.0/features/lora/"],
      ["PyTorch torchao 0.17 — Quantized Inference", "https://docs.pytorch.org/ao/0.17/workflows/inference.html"],
      ["MLflow — ML Experiment Tracking", "https://mlflow.org/docs/latest/ml/tracking/"],
    ],
  },
  {
    id: "sr-005", slug: "ai-agent-software-factories", format: "deep-dive", program: "software-factories", art: "factory",
    title: "AI Agent Software Factories",
    summary: "Follow a feature across three branches. See where agents need independent checks, compare tools and work out the cost of a delivered change.",
    tags: ["AI agents", "Architecture"],
    credits: {
      agents: "AI agents gathered the public sources and wrote the draft.",
      owner: "I chose the question, directed the research and approved the published text.",
      checked: "Three agents independently checked the material claims on outcome studies, open-source projects and paid services against primary sources. A separate pass traced the Vercel request through its issue and three pull requests. The check covered material claims, not every sentence.",
    },
    basis: ["reported", "interpreted"],
    reviewed: "December 15, 2026", minutes: 25,
    question: "How far should a team let coding agents take a change from ticket to release?",
    finding: "Start with recurring work the team can check independently. Let the agent choose how to implement it. Keep approval, release and rollback under explicit control. Expand when more requests reach users without overloading reviewers or increasing failures.",
    outline: [
      "One request, three merges",
      "How a factory works",
      "From ticket to release",
      "Independent checks",
      "Where the time goes",
      "Open-source options",
      "Managed services",
      "Cost per request",
      "Buy, build or wait?",
    ],
    caption: "A worker proposes a revision. A failed check sends it back for a limited repair or stops the run for human review. Approval applies only to the revision that passed. After release the owner can roll it back.",
    sources: [
      ["Vercel AI SDK — Issue #17898, blocked domains", "https://github.com/vercel/ai/issues/17898"],
      ["Vercel AI SDK — Pull request #18033, main", "https://github.com/vercel/ai/pull/18033"],
      ["Vercel AI SDK — Pull request #18035, v6", "https://github.com/vercel/ai/pull/18035"],
      ["Vercel AI SDK — Pull request #18036, v5", "https://github.com/vercel/ai/pull/18036"],
      ["Vercel — Building a software factory for AI SDK", "https://vercel.com/blog/building-a-software-factory-for-ai-sdk"],
      ["StrongDM — Software Factory, scenarios and the Digital Twin Universe", "https://factory.strongdm.ai/"],
      ["Dan Shapiro — The Five Levels, January 23, 2026", "https://www.danshapiro.com/blog/2026/01/the-five-levels-from-spicy-autocomplete-to-the-software-factory/"],
      ["OpenAI — Symphony service specification, §§1–2", "https://github.com/openai/symphony/blob/main/SPEC.md"],
      ["OpenAI — Symphony Elixir, How it works", "https://github.com/openai/symphony/blob/main/elixir/README.md"],
      ["GitHub Docs — About protected branches", "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches"],
      ["Stripe, Alistair Gray — Minions, Part 1", "https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents"],
      ["Stripe, Alistair Gray — Minions, Part 2, Blueprints and CI", "https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2"],
      ["OpenAI — An open-source spec for Codex orchestration, Symphony", "https://openai.com/index/open-source-codex-orchestration-symphony/"],
      ["OpenAI, Ryan Lopopolo — Harness engineering", "https://openai.com/index/harness-engineering/"],
      ["Git — git-worktree, description and details", "https://git-scm.com/docs/git-worktree"],
      ["DORA — Software delivery performance metrics", "https://dora.dev/guides/dora-metrics/"],
      ["GitHub Docs — Risks and mitigations for Copilot cloud agent", "https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/risks-and-mitigations"],
      ["GitHub Docs — Secure use of GitHub Actions, environment secrets", "https://docs.github.com/en/actions/reference/security/secure-use"],
      ["GitHub Docs — OpenID Connect for Actions", "https://docs.github.com/en/actions/concepts/security/openid-connect"],
      ["GitHub Docs — Artifact attestations", "https://docs.github.com/en/actions/concepts/security/artifact-attestations"],
      ["AGENTS.md — Project conventions", "https://agents.md/"],
      ["Agentic AI Foundation — Agent Skills", "https://aaif.io/projects/agent-skills"],
      ["Model Context Protocol — Introduction", "https://modelcontextprotocol.io/docs/getting-started/intro"],
      ["Agent Client Protocol — Introduction", "https://agentclientprotocol.com/overview/introduction"],
      ["Agent2Agent — What is A2A?", "https://a2a-protocol.org/latest/topics/what-is-a2a/"],
      ["OpenTelemetry — Semantic conventions for GenAI agent spans", "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-agent-spans.md"],
      ["Spotify Engineering — Background Coding Agents, Honk Part 3, feedback loops", "https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3"],
      ["Yang et al. — (When) Should a Software Factory be Lights-off?, v1, §§3–4 and Table 1", "https://arxiv.org/html/2610.13668v1"],
      ["METR — Many SWE-bench-Passing PRs Would Not Be Merged into Main", "https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/"],
      ["Spotify Engineering — Background Coding Agents, Honk Part 4, dataset migrations", "https://engineering.atspotify.com/2026/4/background-coding-agents-dataset-migrations-honk-part-4"],
      ["Becker et al., METR — Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity (PDF)", "https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf"],
      ["METR — We are Changing our Developer Productivity Experiment Design", "https://metr.org/blog/2026-02-24-uplift-update/"],
      ["He et al. — AI Writes Faster Than Humans Can Review, v4, §§III–IV and appendices A, C–D", "https://arxiv.org/html/2607.01904v4"],
      ["Chen and Stratton — Artificial Intelligence in the Firm, November 19 working paper, §§4–5 (PDF)", "https://fion.ac/jellyfish.pdf"],
      ["Faros AI — The AI Productivity Paradox", "https://www.faros.ai/blog/ai-software-engineering"],
      ["Faros AI — The Acceleration Whiplash, ten takeaways", "https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways"],
      ["Faros AI — The Speed Trap, eight takeaways", "https://www.faros.ai/blog/ai-speed-trap-takeaways"],
      ["Qodo — The 2026 State of AI Code Quality Report, survey summary", "https://www.qodo.ai/blog/state-of-ai-code-quality-report-2026/"],
      ["Symphony — License", "https://raw.githubusercontent.com/openai/symphony/main/LICENSE"],
      ["Attractor — License", "https://raw.githubusercontent.com/strongdm/attractor/main/LICENSE"],
      ["StrongDM — Attractor repository", "https://github.com/strongdm/attractor"],
      ["StrongDM — Attractor pipeline specification, §1.3", "https://github.com/strongdm/attractor/blob/main/attractor-spec.md"],
      ["Zeroshot — License", "https://raw.githubusercontent.com/the-open-engine/zeroshot/main/LICENSE"],
      ["The Open Engine — Zeroshot, software-change graph", "https://github.com/the-open-engine/zeroshot"],
      ["Paperclip — License", "https://raw.githubusercontent.com/PaperclipAI/paperclip/master/LICENSE"],
      ["Paperclip — Repository, architecture and FAQ", "https://github.com/PaperclipAI/paperclip"],
      ["Kubernetes SIGs — Agent Sandbox, scope and components", "https://github.com/kubernetes-sigs/agent-sandbox"],
      ["Agent Sandbox — License", "https://raw.githubusercontent.com/kubernetes-sigs/agent-sandbox/main/LICENSE"],
      ["Mastra — Self-hosted Factory template, prerequisites and sandbox", "https://github.com/mastra-ai/template-factory-self-hosted"],
      ["Kiro Crew — License", "https://raw.githubusercontent.com/kirodotdev/KiroCrew/main/LICENSE"],
      ["Kiro — Crew agent backends", "https://kiro.dev/docs/crew/features/agent-backends/"],
      ["Kiro — Shared Kiro Crew, access and attribution", "https://kiro.dev/docs/crew/shared-crews/"],
      ["OpenHands — Core license", "https://raw.githubusercontent.com/OpenHands/OpenHands/main/LICENSE"],
      ["OpenHands — Enterprise backend license, Free Trial", "https://raw.githubusercontent.com/OpenHands/enterprise/main/LICENSE"],
      ["OpenHands — Pricing and plan comparison", "https://openhands.dev/pricing"],
      ["Steve Yegge — Gas Town", "https://yegge.ai/gastown"],
      ["Daytona — Archived repository and maintenance notice", "https://github.com/daytonaio/daytona"],
      ["Daytona — v0.190.0 license", "https://raw.githubusercontent.com/daytonaio/daytona/v0.190.0/LICENSE"],
      ["Factory — Workstreams", "https://docs.factory.com/workstreams/overview"],
      ["Factory — Pricing", "https://factory.com/pricing"],
      ["Warp — Self-hosting overview", "https://docs.warp.dev/factories/self-hosting/"],
      ["Warp — Factories pricing, agent hours", "https://www.warp.dev/pricing"],
      ["Cognition — Devin plans and pricing", "https://devin.ai/pricing"],
      ["Cognition — Cognition for Government", "https://cognition.com/blog/cognition-for-government"],
      ["Harness — Augment Code asset acquisition and Cosmos announcement", "https://www.harness.io/press-and-news/harness-acquires-augment-code"],
      ["Blitzy — Sandbox announcement, pricing FAQ", "https://blitzy.com/blog/the-blitzy-sandbox-is-open-autonomous-software-development-at-no-cost"],
      ["GitHub Docs — Enabling Agent Merge automatically with pull request policies", "https://docs.github.com/en/copilot/how-tos/copilot-on-github/set-up-copilot/configure-agent-merge"],
      ["GitHub Docs — Copilot automations, availability and billing", "https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/about-automations"],
      ["OpenAI — Codex Cloud", "https://learn.chatgpt.com/docs/cloud"],
      ["OpenAI — Agents API overview and pricing", "https://developers.openai.com/api/docs/guides/agents-api/overview"],
      ["Anthropic — Pricing, Claude Managed Agents", "https://platform.claude.com/docs/en/about-claude/pricing"],
      ["Google — Jules limits and plans", "https://jules.google/docs/usage-limits"],
      ["Cursor — Run cloud agents on machines you manage", "https://cursor.com/blog/self-hosted-machines"],
      ["Grok — Cursor is now Grok Build", "https://grok.com/news/cursor-is-now-grok-build"],
      ["Anthropic — Choosing an agent environment", "https://platform.claude.com/docs/en/managed-agents/choosing-an-environment"],
      ["Factory — Airgapped Deployment, network contract", "https://docs.factory.com/enterprise/airgapped-deployment"],
      ["Warp — WarpBench, measuring coding agents", "https://www.warp.dev/factories/benchmarks/warpbench"],
      ["Uber Engineering — Running a Software Factory Efficiently at Uber Scale", "https://www.uber.com/us/en/blog/efficient-software-factory/"],
    ],
  },
  {
    id: "sr-001", slug: "codex-ecosystem", format: "deep-dive", program: "agent-platforms", art: "codex",
    title: "Mapping the Codex ecosystem",
    summary: "I use one public example and OpenAI’s documentation to work out where the agent loop runs on each route, which routes run Codex and which responsibilities stay with your application.",
    tags: ["Codex", "Architecture", "AI agents"],
    credits: {
      agents: "AI agents read OpenAI’s documentation and example code and wrote the draft.",
      owner: "I chose the question and the scope, directed the research and approved the published text.",
      checked: "Three agents that did not write the draft checked its claims against the cited pages and found four errors that changed the conclusion. After the corrections, two more agents rechecked the revised text, and a sixth checked the question, summary, key finding and caption, which led me to narrow two of them. The check covered material claims, not every sentence.",
    },
    basis: ["reported", "interpreted"],
    reviewed: "December 16, 2026", minutes: 18,
    question: "When you build on Codex, who runs the agent loop, and what does your application still have to own?",
    finding: "Decide where the loop runs first. Of the three runtimes OpenAI compares, its guide names Codex for the Agents API alone. On each of them, I count four jobs that stay with your application: checking what already happened before a retry, choosing how actions are reviewed, limiting what the agent can reach and knowing who the user is. For the built-in shell and file-editing tools I found no documented way for a person to approve an action inside an Agents API turn, so put that decision in a function tool that is the agent’s only way to act, or in a step your own code runs.",
    outline: [
      "One issue, three owners",
      "Many surfaces",
      "Who runs the loop?",
      "Driving Codex from code",
      "State and recovery",
      "Approvals and limits",
      "Tools and reach",
      "The chat surface",
      "Choosing a starting point",
    ],
    caption: "Where the agent loop runs on each route. With the Agents API it runs in OpenAI’s service, and commands run in an environment you choose. With the Agents SDK it runs in your application. With the Responses API it runs in your application, with optional hosted orchestration. When a script drives Codex, I read the loop as running in the environment where that Codex process runs, such as your machine or a CI job.",
    sources: [
      ["OpenAI Cookbook — Turn a new GitHub issue into an investigation, Agents API example with code", "https://github.com/openai/openai-cookbook/tree/6dc6324fb9ed780b32b787f23fad336e9f1eff15/examples/agents_api/apps/github_issues"],
      ["OpenAI — Agents, compare runtime options", "https://developers.openai.com/api/docs/guides/agents"],
      ["OpenAI — Agents API overview", "https://developers.openai.com/api/docs/guides/agents-api/overview"],
      ["OpenAI — Agents API architecture", "https://developers.openai.com/api/docs/guides/agents-api/architecture"],
      ["OpenAI — Agents API, self-hosted sandboxes", "https://developers.openai.com/api/docs/guides/agents-api/environments/self-hosted"],
      ["OpenAI — Agents API, OpenAI-hosted sandboxes", "https://developers.openai.com/api/docs/guides/agents-api/environments/openai-hosted"],
      ["OpenAI — Agents SDK", "https://developers.openai.com/api/docs/guides/agents/sdk"],
      ["OpenAI — Agents SDK, running agents", "https://developers.openai.com/api/docs/guides/agents/running-agents"],
      ["OpenAI — Migrate to the Responses API", "https://developers.openai.com/api/docs/guides/migrate-to-responses"],
      ["OpenAI, ChatGPT Learn — Codex SDK", "https://learn.chatgpt.com/docs/codex-sdk"],
      ["OpenAI, ChatGPT Learn — Codex App Server", "https://learn.chatgpt.com/docs/app-server"],
      ["OpenAI, ChatGPT Learn — Codex non-interactive mode", "https://learn.chatgpt.com/docs/non-interactive-mode"],
      ["OpenAI, ChatGPT Learn — Codex GitHub Action", "https://learn.chatgpt.com/docs/github-action"],
      ["OpenAI, ChatGPT Learn — Codex open source", "https://learn.chatgpt.com/docs/open-source"],
      ["OpenAI — Agents API, events and items", "https://developers.openai.com/api/docs/guides/agents-api/sessions/events"],
      ["OpenAI — Agents API, errors and recovery", "https://developers.openai.com/api/docs/guides/agents-api/errors"],
      ["OpenAI — Agents API, manage sessions", "https://developers.openai.com/api/docs/guides/agents-api/sessions/manage"],
      ["OpenAI — Agents API, functions", "https://developers.openai.com/api/docs/guides/agents-api/tools/functions"],
      ["OpenAI — Agents API, automatic review", "https://developers.openai.com/api/docs/guides/agents-api/sessions/approvals"],
      ["OpenAI — Agents SDK, guardrails and human review", "https://developers.openai.com/api/docs/guides/agents/guardrails-approvals"],
      ["OpenAI — Agents SDK, results and state", "https://developers.openai.com/api/docs/guides/agents/results"],
      ["OpenAI, ChatGPT Learn — Codex agent approvals and security", "https://learn.chatgpt.com/docs/agent-approvals-security"],
      ["OpenAI, ChatGPT Learn — Codex sandbox", "https://learn.chatgpt.com/docs/sandboxing"],
      ["OpenAI, ChatGPT Learn — Model Context Protocol in ChatGPT and Codex", "https://learn.chatgpt.com/docs/extend/mcp"],
      ["OpenAI — Agents API, MCP connections", "https://developers.openai.com/api/docs/guides/agents-api/tools/mcp"],
      ["OpenAI — ChatKit", "https://developers.openai.com/api/docs/guides/chatkit"],
      ["OpenAI — Run ChatKit on your own server", "https://developers.openai.com/api/docs/guides/custom-chatkit"],
      ["OpenAI — Actions in ChatKit", "https://developers.openai.com/api/docs/guides/chatkit-actions"],
      ["OpenAI — Migrate from Agent Builder", "https://developers.openai.com/api/docs/guides/agent-builder/migrate-from-agent-builder"],
      ["OpenAI, ChatGPT Learn — Codex Cloud", "https://learn.chatgpt.com/docs/cloud"],
      ["OpenAI — Agents SDK, orchestration and handoffs", "https://developers.openai.com/api/docs/guides/agents/orchestration"],
      ["OpenAI — Agents API, run and continue sessions", "https://developers.openai.com/api/docs/guides/agents-api/sessions"],
      ["OpenAI — API reference, create agent session input events", "https://developers.openai.com/api/reference/resources/beta/subresources/agents/subresources/sessions/subresources/events/methods/create"],
      ["OpenAI Cookbook — Build an SRE agent for incident response, Agents API example", "https://developers.openai.com/cookbook/examples/agents_api/apps/sev_bot/readme"],
      ["OpenAI — Agents API, computer use", "https://developers.openai.com/api/docs/guides/agents-api/tools/computer-use"],
    ],
  },
  {
    id: "sr-007", slug: "what-is-autonomous-research", format: "study", program: "autonomous-research", art: "autonomy",
    title: "What is autonomous research?",
    summary: "I use Andrej Karpathy’s autoresearch and Google’s AlphaEvolve to show how the tests we choose shape the ideas an AI agent pursues.",
    tags: ["AI agents", "Evaluation"],
    credits: {
      agents: "AI agents researched the sources, drafted the article and revised it after review.",
      owner: "I chose the topic and asked the agents to put evaluation first and examine Karpathy’s autoresearch.",
      checked: "Three other agents checked this revision against the sources, read the project code and verified the worked examples.",
    },
    basis: ["reported", "interpreted"],
    reviewed: "December 18, 2026", minutes: 9,
    question: "When does an AI assistant start directing part of a research project?",
    finding: "To me, research becomes autonomous when a system can use evidence from one step to choose and carry out the next. I’d design and test the evaluation before letting an agent run its first experiment. A bad measurement can steer every decision that follows.",
    outline: [
      "What counts as better?",
      "Who picks the next experiment?",
      "Karpathy’s five-minute training runs",
      "Scoring a machine and scoring a rule",
      "Why a small rule matters",
      "When the score fools you",
      "What becomes worth trying?",
    ],
    caption: "How a scheduling rule reached production. AlphaEvolve uses simulated results on past workloads to propose more rules. Google’s team compares a selected rule on unseen workloads, deploys it and measures how much computing capacity it recovers. Adapted from AlphaEvolve, Figure 2 and §3.3.1.",
    sources: [
      ["Anthropic — Demystifying evals for AI agents, §§2 and 5", "https://www.anthropic.com/research/demystifying-evals-for-ai-agents"],
      ["Hugo Selbie, Google Cloud — A methodical approach to agent evaluation, evaluation data and golden datasets", "https://cloud.google.com/blog/topics/developers-practitioners/a-methodical-approach-to-agent-evaluation"],
      ["Snoek, Larochelle and Adams — Practical Bayesian Optimization of Machine Learning Algorithms, NeurIPS 2012, §2.2 (PDF)", "https://proceedings.neurips.cc/paper_files/paper/2012/file/05311655a15b75fab86956663e1819cd-Paper.pdf#page=2"],
      ["Andrej Karpathy — autoresearch, project overview at 228791f", "https://github.com/karpathy/autoresearch/blob/228791fb499afffb54b46200aca536f79142f117/README.md"],
      ["Karpathy — autoresearch instructions, baseline and experiment loop, program.md at 228791f", "https://github.com/karpathy/autoresearch/blob/228791fb499afffb54b46200aca536f79142f117/program.md#L19-L114"],
      ["Karpathy — autoresearch training timer and validation, train.py at 228791f", "https://github.com/karpathy/autoresearch/blob/228791fb499afffb54b46200aca536f79142f117/train.py#L575-L624"],
      ["Karpathy — autoresearch prediction targets and bits per byte, prepare.py at 228791f", "https://github.com/karpathy/autoresearch/blob/228791fb499afffb54b46200aca536f79142f117/prepare.py#L334-L365"],
      ["Novikov and colleagues — AlphaEvolve: A coding agent for scientific and algorithmic discovery, Figures 2 and 6, §3.3.1 (PDF)", "https://arxiv.org/pdf/2506.13131#page=14"],
      ["Google DeepMind — AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms, data center scheduling", "https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/"],
      ["Feldman, Frostig and Hardt — The Advantages of Multiple Classes for Reducing Overfitting from Test Set Reuse, ICML 2019 (PDF)", "https://proceedings.mlr.press/v97/feldman19a/feldman19a.pdf"],
      ["Wen and colleagues — Automated weak-to-strong researcher, evaluation, §3.5 and reward hacking", "https://alignment.anthropic.com/2026/automated-w2s-researcher/"],
      ["Tyler Hughes, Flexcompute — Can AI Agents Autonomously Design Components on Photonic Chips?, Experiment 3", "https://engineering.flexcompute.com/articles/autoresearch-photonic-design/"],
    ],
  },
];

export const featured = studies.find(study => study.id === "sr-006")!;

export const STUDIES_PER_PAGE = 8;

export type LibraryView = { query: string; tag: string; format: Format | ""; page: number };

export function libraryResults(
  catalog: readonly Study[],
  { query = "", tag = "", format = "", page = 1 }: Partial<LibraryView> = {},
  saved?: readonly string[],
) {
  const all = saved ? catalog.filter(s => saved.includes(s.id)) : catalog;
  const words = query.toLowerCase().match(/\S+/g) ?? [];
  const matches = all.filter(s => {
    if (format && s.format !== format) return false;
    if (tag && !s.tags.includes(tag)) return false;
    if (!words.length) return true;
    const text = [
      formats[s.format], programs[s.program], s.title, s.summary, s.question, s.finding, ...s.tags, ...s.outline,
      ...s.sources.map(([name]) => name),
    ].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });

  const total = matches.length;
  const pages = Math.ceil(total / STUDIES_PER_PAGE);
  const current = Number.isSafeInteger(page) ? Math.max(1, Math.min(page, pages)) : 1;
  const offset = (current - 1) * STUDIES_PER_PAGE;
  return { all, total, pages, current, results: matches.slice(offset, offset + STUDIES_PER_PAGE) };
}

// Keep both ends and a short window around the current page.
export function pageNumbers(current: number, pages: number): (number | null)[] {
  if (pages <= 1) return [];
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, null, pages];
  if (current >= pages - 3) return [1, null, pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, null, current - 1, current, current + 1, null, pages];
}
