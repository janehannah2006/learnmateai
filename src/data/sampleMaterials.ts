import type {
  AcademicLevel,
  StudyMaterial,
  SubjectCategory,
  WorkflowStageState,
} from '../types/study';

export const SUBJECT_CATEGORIES: SubjectCategory[] = [
  'Computer Science',
  'Molecular Biology',
  'Linear Algebra',
  'Economics',
  'Organic Chemistry',
  'Physics',
];

export const INITIAL_STUDY_MATERIALS: StudyMaterial[] = [
  {
    id: 'mat-transformer-attention',
    title: 'Transformer Architecture & Scaled Dot-Product Attention',
    subject: 'Computer Science',
    topic: 'Deep Learning Sequence Modeling',
    level: 'Undergraduate',
    createdAt: 'Dec 17, 2026',
    readTimeMinutes: 14,
    isPreviewSample: true,
    sources: {
      youtubeUrl: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
      youtubeTitle: 'CS224N Lecture 8: Self-Attention and Transformers',
      pdfNames: ['Attention_Is_All_You_Need_Annotated.pdf'],
    },
    notes: [
      {
        id: 'n-1',
        heading: '1. Moving Beyond Recurrent Bottlenecks',
        summary:
          'Traditional RNNs and LSTMs process tokens sequentially, creating an O(n) path length between distant words and preventing parallelization across time steps during training.',
        bulletPoints: [
          'Recurrent hidden states compress entire prefix histories into a single fixed-size vector, degrading performance on long-range dependencies.',
          'Transformers replace recurrence with self-attention, enabling constant O(1) path length between any two positions in a sequence.',
          'All token representations within a layer are computed simultaneously using batched matrix multiplications on GPUs/TPUs.',
        ],
        keyInsight:
          'Self-attention trades sequential time complexity for quadratic O(n^2) memory across sequence length, unlocking massive parallel training.',
      },
      {
        id: 'n-2',
        heading: '2. Query, Key, and Value Projections',
        summary:
          'Each input token embedding is linearly projected into three distinct vector spaces—Query (Q), Key (K), and Value (V)—using learned parameter matrices W_Q, W_K, and W_V.',
        bulletPoints: [
          'The Query vector represents what contextual information the current token is searching for.',
          'The Key vector acts as an addressable descriptor advertising what information each token holds.',
          'The Value vector carries the actual content aggregated once compatibility weights are normalized via softmax.',
        ],
        keyInsight:
          'Dividing dot products by sqrt(d_k) keeps variance near 1 so softmax gradients do not vanish in high-dimensional embeddings.',
      },
      {
        id: 'n-3',
        heading: '3. Multi-Head Attention & Positional Encoding',
        summary:
          'Running multiple attention heads in parallel allows the model to jointly attend to syntactic, semantic, and positional relationships across distinct representation subspaces.',
        bulletPoints: [
          'Each head operates on reduced dimensionality d_k = d_model / h, keeping total compute comparable to single-head full-dimension attention.',
          'Because pure attention is permutation-equivariant, sinusoidal or rotary positional encodings inject token order information.',
          'Residual connections paired with Layer Normalization stabilize gradient flow across deep stacks of encoder and decoder blocks.',
        ],
        keyInsight:
          'Without positional encodings, a Transformer treats a sentence as an unordered bag of tokens.',
      },
    ],
    diagrams: [
      {
        id: 'diag-transformer-1',
        title: 'Scaled Dot-Product & Transformer Encoder Block',
        figureNumber: 'Figure 1.1',
        caption:
          'Signal flow from embedded input tokens through Multi-Head Self-Attention, residual normalization, and position-wise feed-forward layers.',
        type: 'block-diagram',
        nodes: [
          {
            id: 'input',
            label: 'Input Embeddings',
            sublabel: 'Token + Position',
            description:
              'Maps discrete token IDs into continuous d_model vectors and adds positional encodings so sequence order is preserved.',
            column: 0,
            row: 1,
            tone: 'slate',
          },
          {
            id: 'qkv',
            label: 'Q / K / V Projections',
            sublabel: 'Linear Layers',
            description:
              'Projects each token vector into Query, Key, and Value subspaces via learned weight matrices W_Q, W_K, and W_V.',
            column: 1,
            row: 0,
            tone: 'lavender',
          },
          {
            id: 'attn',
            label: 'Multi-Head Attention',
            sublabel: 'Softmax(QK^T / √d_k)V',
            description:
              'Computes scaled dot-product compatibility scores across h parallel heads, then concatenates and projects the outputs.',
            column: 1,
            row: 2,
            tone: 'blue',
          },
          {
            id: 'norm1',
            label: 'Add & LayerNorm',
            sublabel: 'Residual Skip',
            description:
              'Adds the pre-attention input back to the attention output and normalizes across feature dimensions for training stability.',
            column: 2,
            row: 1,
            tone: 'lavender',
          },
          {
            id: 'ffn',
            label: 'Feed-Forward MLP',
            sublabel: '2-Layer ReLU/GELU',
            description:
              'Applies an identical non-linear transformation independently to each token position, expanding then projecting back to d_model.',
            column: 3,
            row: 0,
            tone: 'blue',
          },
          {
            id: 'output',
            label: 'Contextual Output',
            sublabel: 'Encoded Sequence',
            description:
              'Produces context-enriched token representations passed either to the next encoder layer or decoder cross-attention.',
            column: 3,
            row: 2,
            tone: 'emerald',
          },
        ],
        edges: [
          { from: 'input', to: 'qkv', label: 'Embed' },
          { from: 'qkv', to: 'attn', label: 'Q, K, V' },
          { from: 'attn', to: 'norm1', label: 'Concat' },
          { from: 'input', to: 'norm1', label: 'Skip' },
          { from: 'norm1', to: 'ffn', label: 'Normed' },
          { from: 'ffn', to: 'output', label: 'Add & Norm' },
        ],
      },
    ],
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Compute Raw Similarity Scores',
        inputState: 'Query matrix Q (n x d_k) and Key matrix K (n x d_k)',
        mechanism:
          'Multiply Q by the transpose of K to measure pairwise dot-product alignment between every query token and every key token in the sequence.',
        outputState: 'Unnormalized score matrix S of shape (n x n)',
        formula: 'S = Q · Kᵀ',
      },
      {
        stepNumber: 2,
        title: 'Scale by Inverse Square Root of Key Dimension',
        inputState: 'Score matrix S with variance growing proportionally to d_k',
        mechanism:
          'Divide every entry of S by sqrt(d_k) to prevent large magnitudes from pushing softmax into flat saturation regions with near-zero gradients.',
        outputState: 'Variance-stabilized score matrix S_scaled',
        formula: 'S_scaled = (Q · Kᵀ) / √d_k',
      },
      {
        stepNumber: 3,
        title: 'Apply Optional Mask & Row-Wise Softmax',
        inputState: 'S_scaled matrix (plus causal upper-triangular -∞ mask in decoders)',
        mechanism:
          'Exponentiate and normalize across each row so attention weights for every query token are non-negative and sum strictly to 1.0.',
        outputState: 'Attention weight probability matrix A of shape (n x n)',
        formula: 'A = softmax(S_scaled + M)',
      },
      {
        stepNumber: 4,
        title: 'Weighted Aggregation of Value Vectors',
        inputState: 'Attention weights A (n x n) and Value matrix V (n x d_v)',
        mechanism:
          'Multiply A by V so each output token becomes a context-weighted linear combination of all relevant value vectors in the sequence.',
        outputState: 'Contextualized output representation Z (n x d_v)',
        formula: 'Z = A · V',
      },
    ],
    definitions: [
      {
        id: 'def-1',
        term: 'Self-Attention',
        definition:
          'A sequence modeling mechanism that computes a representation of each token by relating all positions within the same sequence.',
        contextExample:
          'In "The animal did not cross the street because it was too tired", self-attention links "it" strongly to "animal".',
        importance: 'Core',
      },
      {
        id: 'def-2',
        term: 'Causal Masking',
        definition:
          'Setting attention scores for future token positions (j > i) to negative infinity before softmax so autoregressive decoders cannot peek ahead.',
        contextExample:
          'Used in GPT-style language models during training to preserve left-to-right token generation.',
        importance: 'Exam Frequent',
      },
      {
        id: 'def-3',
        term: 'Layer Normalization',
        definition:
          'A normalization technique that standardizes activations across the feature dimension of each individual token independently of batch size.',
        contextExample:
          'Applied around sub-layers (Pre-LN or Post-LN) to prevent exploding or vanishing activations in deep networks.',
        importance: 'Core',
      },
      {
        id: 'def-4',
        term: 'Positional Encoding',
        definition:
          'Deterministic sinusoidal or learned vectors added to token embeddings to inject absolute or relative sequence order information.',
        contextExample:
          'Enables the network to distinguish "Dog bites man" from "Man bites dog".',
        importance: 'Exam Frequent',
      },
    ],
    mcqs: [
      {
        id: 'mcq-1',
        question:
          'Why is the dot product QKᵀ divided by √d_k in scaled dot-product attention?',
        options: [
          'To reduce the number of trainable parameters in the linear layers',
          'To prevent large dot-product magnitudes from pushing softmax into regions with vanishing gradients',
          'To enforce causal masking in autoregressive decoding',
          'To convert quadratic O(n²) attention complexity into linear O(n) complexity',
        ],
        correctIndex: 1,
        explanation:
          'When d_k is large, the variance of dot products between unit-variance vectors grows as d_k. Dividing by √d_k restores unit variance, keeping softmax outputs well-conditioned with healthy gradients.',
        difficulty: 'Foundational',
      },
      {
        id: 'mcq-2',
        question:
          'What is the time and memory complexity of standard full self-attention with respect to sequence length n and embedding dimension d?',
        options: [
          'O(n · d) time and O(n) memory',
          'O(n² · d) time and O(n²) attention-matrix memory',
          'O(log n · d) time and O(d²) memory',
          'O(n · d²) time and O(n · d) memory exclusively',
        ],
        correctIndex: 1,
        explanation:
          'Computing QKᵀ across n tokens of dimension d requires O(n² · d) operations and materializes an n × n attention weight matrix requiring O(n²) memory.',
        difficulty: 'Intermediate',
      },
      {
        id: 'mcq-3',
        question:
          'In a Transformer decoder, which attention sub-layer uses keys and values from the encoder output while taking queries from the decoder?',
        options: [
          'Masked Self-Attention',
          'Position-wise Feed-Forward Network',
          'Encoder-Decoder Cross-Attention',
          'Positional Embedding Layer',
        ],
        correctIndex: 2,
        explanation:
          'Cross-attention allows every decoder position to attend over all positions in the encoded source sequence by using decoder queries against encoder keys and values.',
        difficulty: 'Intermediate',
      },
      {
        id: 'mcq-4',
        question:
          'If positional encodings are completely removed from a Transformer encoder, how does the model behave with respect to input token order?',
        options: [
          'It automatically infers order through the feed-forward layers',
          'It becomes permutation-equivariant, treating the input like a set rather than an ordered sequence',
          'It defaults to left-to-right recurrent processing',
          'Its softmax weights collapse to uniform values across all heads',
        ],
        correctIndex: 1,
        explanation:
          'Both self-attention and position-wise MLPs operate identically regardless of index permutation, so permuting the input simply permutes the output without altering relationships.',
        difficulty: 'Advanced',
      },
    ],
    summary: {
      overview:
        'The Transformer replaces sequential recurrence with Multi-Head Self-Attention, enabling full sequence parallelization and direct O(1) interaction between distant tokens. Combined with positional encodings, residual connections, LayerNorm, and feed-forward layers, it forms the foundation of modern sequence-to-sequence and large language models.',
      coreTakeaways: [
        'Self-attention computes dynamic, content-based weights via Query-Key similarity and aggregates Value vectors.',
        'Scaling by 1/√d_k stabilizes softmax gradients as embedding dimensions grow.',
        'Multi-head projections let the model attend to multiple linguistic or structural patterns simultaneously.',
        'Positional encodings are mandatory because pure attention has no built-in notion of token order.',
      ],
      revisionChecklist: [
        'Write the scaled dot-product attention equation from memory and explain each matrix dimension.',
        'Contrast encoder self-attention, masked decoder self-attention, and cross-attention.',
        'Explain why Transformers parallelize better than LSTMs during training but scale quadratically with context length.',
      ],
    },
    examQuestions: [
      {
        id: 'eq-1',
        question:
          'Derive the variance of the dot product q · k assuming independent zero-mean unit-variance entries, and explain how this justifies the 1/√d_k scaling factor.',
        questionType: 'Short Answer',
        marks: 5,
        modelAnswer:
          'For q, k in R^(d_k) with E[q_i] = E[k_i] = 0 and Var(q_i) = Var(k_i) = 1, each product term q_i k_i has mean 0 and variance 1. Summing d_k independent terms yields Var(q · k) = d_k and standard deviation √d_k. Dividing by √d_k normalizes the variance back to 1, preventing extreme logits from saturating softmax.',
        keyRubricPoints: [
          'State independence and unit variance assumptions (1 pt)',
          'Show Var(sum q_i k_i) = d_k (2 pts)',
          'Connect unscaled variance to softmax saturation and vanishing gradients (2 pts)',
        ],
      },
      {
        id: 'eq-2',
        question:
          'Compare Multi-Head Attention with single-head attention of the same total dimension d_model in terms of expressive capacity and computational cost.',
        questionType: 'Long Answer',
        marks: 10,
        modelAnswer:
          'Splitting d_model into h heads of dimension d_k = d_model / h maintains nearly identical FLOPs because each head performs smaller matrix multiplications whose sum matches one full-size projection. Expressively, however, single-head attention averages all relationships into one probability distribution, whereas multi-head attention enables separate heads to specialize in coreference, syntax, and local proximity simultaneously.',
        keyRubricPoints: [
          'Show dimensional split d_k = d_v = d_model / h (3 pts)',
          'Demonstrate equivalent total compute complexity (3 pts)',
          'Explain subspace specialization and avoidance of averaging bottleneck (4 pts)',
        ],
      },
      {
        id: 'eq-3',
        question:
          'You are deploying a Transformer for 64,000-token legal documents and hit out-of-memory errors during attention computation. Identify the bottleneck and propose two architectural mitigations.',
        questionType: 'Conceptual Application',
        marks: 8,
        modelAnswer:
          'The bottleneck is materializing the O(n²) attention matrix across 64k tokens per head. Mitigations include FlashAttention (tiling Q, K, V in SRAM to avoid writing the full n × n matrix to HBM) and sparse/sliding-window attention (restricting each token to local windows plus global summary tokens).',
        keyRubricPoints: [
          'Pinpoint O(n²) attention matrix memory growth (2 pts)',
          'Explain IO-aware tiling / FlashAttention (3 pts)',
          'Explain sliding-window, dilated, or linear attention trade-offs (3 pts)',
        ],
      },
    ],
  },
  {
    id: 'mat-cellular-respiration',
    title: 'Cellular Respiration, Citric Acid Cycle & Chemiosmosis',
    subject: 'Molecular Biology',
    topic: 'Bioenergetics & Metabolic Pathways',
    level: 'Undergraduate',
    createdAt: 'Dec 15, 2026',
    readTimeMinutes: 12,
    isPreviewSample: true,
    sources: {
      youtubeUrl: 'https://www.youtube.com/watch?v=4Eo7JtRA7lg',
      youtubeTitle: 'MIT 7.012: Glycolysis, Krebs Cycle, and Oxidative Phosphorylation',
      pdfNames: ['Lehninger_Ch14_Metabolism_Notes.pdf'],
    },
    notes: [
      {
        id: 'bio-n1',
        heading: '1. Glycolysis: Cytosolic Investment and Payoff',
        summary:
          'Glycolysis is an anaerobic, ten-enzyme pathway in the cytosol that splits one 6-carbon glucose molecule into two 3-carbon pyruvate molecules.',
        bulletPoints: [
          'The energy investment phase consumes 2 ATP to phosphorylate glucose and fructose-6-phosphate (catalyzed by hexokinase and PFK-1).',
          'Phosphofructokinase-1 (PFK-1) is the primary allosteric pacemaker: inhibited by high ATP/citrate and activated by AMP and fructose-2,6-bisphosphate.',
          'The payoff phase generates 4 ATP via substrate-level phosphorylation and 2 NADH, resulting in a net yield of 2 ATP, 2 NADH, and 2 pyruvate.',
        ],
        keyInsight:
          'Glycolysis does not require oxygen directly, but requires continuous regeneration of NAD+ via respiration or fermentation.',
      },
      {
        id: 'bio-n2',
        heading: '2. Pyruvate Oxidation & The Citric Acid Cycle',
        summary:
          'In the presence of oxygen, pyruvate enters the mitochondrial matrix, is converted to Acetyl-CoA, and enters the cyclic oxidation of the Citric Acid (Krebs) Cycle.',
        bulletPoints: [
          'Pyruvate dehydrogenase complex removes one CO2 and produces 1 NADH per pyruvate.',
          'Each turn of the Citric Acid Cycle oxidizes one 2-carbon acetyl group into 2 CO2, generating 3 NADH, 1 FADH2, and 1 GTP/ATP.',
          'Because one glucose produces two pyruvate molecules, the cycle turns twice per glucose.',
        ],
        keyInsight:
          'Most chemical energy extracted in the Krebs cycle is stored temporarily in high-energy electron carriers (NADH and FADH2), not direct ATP.',
      },
      {
        id: 'bio-n3',
        heading: '3. Electron Transport Chain & Chemiosmotic ATP Synthesis',
        summary:
          'NADH and FADH2 donate electrons to protein complexes embedded in the inner mitochondrial membrane, powering proton pumping into the intermembrane space.',
        bulletPoints: [
          'Complexes I, III, and IV pump H+ across the inner membrane, creating an electrochemical proton-motive force (pH + voltage gradient).',
          'Molecular oxygen (O2) serves as the terminal electron acceptor at Complex IV, combining with electrons and protons to form H2O.',
          'Protons flow back into the matrix through ATP synthase (F0F1 complex), driving conformational synthesis of ~26–28 ATP per glucose.',
        ],
        keyInsight:
          'Without oxygen at Complex IV, electron transport stalls immediately, collapsing the proton gradient and halting oxidative phosphorylation.',
      },
    ],
    diagrams: [
      {
        id: 'diag-bio-1',
        title: 'Aerobic Cellular Respiration Energy Flow',
        figureNumber: 'Figure 2.1',
        caption:
          'Compartmentalized progression from cytosolic glycolysis into mitochondrial matrix oxidation and inner-membrane chemiosmosis.',
        type: 'flowchart',
        nodes: [
          {
            id: 'glyc',
            label: 'Glycolysis',
            sublabel: 'Cytosol · Net 2 ATP',
            description:
              'Converts 1 glucose into 2 pyruvate, yielding 2 net ATP and 2 NADH without requiring oxygen.',
            column: 0,
            row: 1,
            tone: 'blue',
          },
          {
            id: 'pdh',
            label: 'Pyruvate Oxidation',
            sublabel: 'Matrix Entry',
            description:
              'Pyruvate dehydrogenase decarboxylates pyruvate into Acetyl-CoA, releasing 2 CO2 and 2 NADH per glucose.',
            column: 1,
            row: 1,
            tone: 'lavender',
          },
          {
            id: 'krebs',
            label: 'Citric Acid Cycle',
            sublabel: 'Mitochondrial Matrix',
            description:
              'Completely oxidizes acetyl carbons into 4 CO2, producing 6 NADH, 2 FADH2, and 2 ATP/GTP per glucose.',
            column: 2,
            row: 0,
            tone: 'lavender',
          },
          {
            id: 'etc',
            label: 'Electron Transport',
            sublabel: 'Inner Membrane',
            description:
              'Transfers electrons from NADH/FADH2 to O2 across Complexes I–IV while pumping H+ into the intermembrane space.',
            column: 2,
            row: 2,
            tone: 'blue',
          },
          {
            id: 'atp',
            label: 'ATP Synthase',
            sublabel: 'Chemiosmosis · ~28 ATP',
            description:
              'Harnesses the proton-motive force to phosphorylate ADP + Pi into ~26–28 ATP molecules.',
            column: 3,
            row: 1,
            tone: 'emerald',
          },
        ],
        edges: [
          { from: 'glyc', to: 'pdh', label: '2 Pyruvate' },
          { from: 'pdh', to: 'krebs', label: '2 Acetyl-CoA' },
          { from: 'krebs', to: 'etc', label: 'NADH / FADH2' },
          { from: 'glyc', to: 'etc', label: '2 NADH' },
          { from: 'etc', to: 'atp', label: 'H+ Gradient' },
        ],
      },
    ],
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Cytosolic Glucose Cleavage',
        inputState: '1 Glucose (C6H12O6) + 2 NAD+ + 2 ADP + 2 Pi',
        mechanism:
          'Ten sequential enzymatic reactions split hexose sugar into two triose phosphates and harvest energy via substrate-level phosphorylation.',
        outputState: '2 Pyruvate + 2 NADH + 2 net ATP',
        formula: 'Glucose → 2 Pyruvate + 2 ATP + 2 NADH',
      },
      {
        stepNumber: 2,
        title: 'Matrix Decarboxylation & Krebs Oxidation',
        inputState: '2 Pyruvate + 8 NAD+ + 2 FAD + 2 ADP',
        mechanism:
          'Pyruvate forms Acetyl-CoA and condenses with oxaloacetate to form citrate, undergoing successive oxidative decarboxylations.',
        outputState: '6 CO2 + 8 NADH + 2 FADH2 + 2 ATP',
        formula: '2 Pyruvate → 6 CO₂ + 8 NADH + 2 FADH₂ + 2 ATP',
      },
      {
        stepNumber: 3,
        title: 'Proton Pumping & Oxidative Phosphorylation',
        inputState: '10 NADH + 2 FADH2 + 6 O2 + ~28 ADP',
        mechanism:
          'Electrons cascade down increasing reduction potentials to O2; proton efflux through ATP synthase rotates the catalytic stalk.',
        outputState: '6 H2O + ~26–28 ATP (Total ~30–32 ATP per glucose)',
        formula: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + ~30–32 ATP',
      },
    ],
    definitions: [
      {
        id: 'bio-d1',
        term: 'Chemiosmosis',
        definition:
          'The coupling of an electrochemical proton (H+) gradient across a biological membrane to the mechanical synthesis of ATP by ATP synthase.',
        contextExample:
          'Explained by Peter Mitchell’s chemiosmotic hypothesis for both mitochondria and chloroplasts.',
        importance: 'Core',
      },
      {
        id: 'bio-d2',
        term: 'Substrate-Level Phosphorylation',
        definition:
          'Direct enzymatic transfer of a phosphate group from a high-energy metabolic intermediate to ADP to form ATP.',
        contextExample:
          'Accounts for the 2 net ATP in glycolysis and 2 GTP/ATP in the Citric Acid Cycle.',
        importance: 'Exam Frequent',
      },
      {
        id: 'bio-d3',
        term: 'Phosphofructokinase-1 (PFK-1)',
        definition:
          'The key regulatory allosteric enzyme catalyzing the committed step of glycolysis (fructose-6-phosphate to fructose-1,6-bisphosphate).',
        contextExample:
          'High cellular ATP slows PFK-1 to prevent unnecessary glucose breakdown.',
        importance: 'Exam Frequent',
      },
    ],
    mcqs: [
      {
        id: 'bio-q1',
        question:
          'Which molecule acts as the final electron acceptor at Complex IV of the mitochondrial electron transport chain?',
        options: ['NAD+', 'Pyruvate', 'Molecular Oxygen (O2)', 'Carbon Dioxide (CO2)'],
        correctIndex: 2,
        explanation:
          'Oxygen has a high electronegativity and accepts electrons at Complex IV, combining with protons to form water.',
        difficulty: 'Foundational',
      },
      {
        id: 'bio-q2',
        question:
          'Why does oxidation of FADH2 yield fewer ATP molecules than oxidation of NADH?',
        options: [
          'FADH2 operates only in the cytosol outside the mitochondria',
          'FADH2 donates electrons to Complex II, bypassing proton-pumping Complex I',
          'FADH2 inhibits ATP synthase directly',
          'FADH2 carries only one electron instead of two',
        ],
        correctIndex: 1,
        explanation:
          'NADH enters at Complex I (pumping protons at I, III, IV), whereas FADH2 enters at Complex II, which does not pump protons across the membrane.',
        difficulty: 'Intermediate',
      },
      {
        id: 'bio-q3',
        question:
          'If a chemical uncoupler makes the inner mitochondrial membrane freely permeable to H+ ions, what happens immediately?',
        options: [
          'Oxygen consumption stops completely',
          'ATP synthesis drops sharply while electron transport and heat release accelerate',
          'Glycolysis reverses into gluconeogenesis',
          'The intermembrane space becomes strongly acidic',
        ],
        correctIndex: 1,
        explanation:
          'Uncouplers dissipate the proton gradient as heat, removing back-pressure on the ETC so oxygen consumption rises while ATP synthase stalls.',
        difficulty: 'Advanced',
      },
    ],
    summary: {
      overview:
        'Aerobic cellular respiration extracts ~30–32 ATP per glucose molecule through three coordinated stages: cytosolic glycolysis, mitochondrial Citric Acid Cycle, and inner-membrane oxidative phosphorylation driven by chemiosmosis.',
      coreTakeaways: [
        'PFK-1 governs glycolytic flux according to the cell’s ATP/AMP energy charge.',
        'All six carbons of glucose are released as CO2 by the end of the Citric Acid Cycle.',
        'Oxidative phosphorylation contributes ~90% of total ATP via the proton-motive force.',
      ],
      revisionChecklist: [
        'Map the exact cellular compartment for every stage of respiration.',
        'Track net ATP, NADH, FADH2, and CO2 totals per single glucose molecule.',
        'Explain the physiological effect of cyanide (Complex IV inhibitor) vs DNP (uncoupler).',
      ],
    },
    examQuestions: [
      {
        id: 'bio-eq1',
        question:
          'Contrast substrate-level phosphorylation with oxidative phosphorylation in terms of mechanism, location, and relative ATP yield.',
        questionType: 'Short Answer',
        marks: 6,
        modelAnswer:
          'Substrate-level phosphorylation transfers a phosphate directly from an organic substrate to ADP in the cytosol (glycolysis) and matrix (Krebs cycle), yielding 4 net ATP per glucose. Oxidative phosphorylation uses a redox-driven proton gradient across the inner mitochondrial membrane to power ATP synthase, generating ~26–28 ATP per glucose.',
        keyRubricPoints: [
          'Define direct enzymatic phosphate transfer vs proton-gradient synthesis (2 pts)',
          'Identify correct cellular compartments (2 pts)',
          'Cite accurate comparative yields (~4 vs ~26–28 ATP) (2 pts)',
        ],
      },
    ],
  },
  {
    id: 'mat-eigenvalues-linear-algebra',
    title: 'Eigenvalues, Eigenvectors & Matrix Diagonalization',
    subject: 'Linear Algebra',
    topic: 'Spectral Decomposition & Linear Transformations',
    level: 'Undergraduate',
    createdAt: 'Dec 12, 2026',
    readTimeMinutes: 11,
    isPreviewSample: true,
    sources: {
      youtubeUrl: 'https://www.youtube.com/watch?v=PFDu9oVAE-g',
      youtubeTitle: 'Essence of Linear Algebra: Eigenvectors and Eigenvalues',
      pdfNames: ['Strang_Linear_Algebra_Ch6_Eigenvalues.pdf'],
    },
    notes: [
      {
        id: 'la-n1',
        heading: '1. Geometric Intuition of Invariant Directions',
        summary:
          'Most vectors rotate and stretch when multiplied by a square matrix A, but eigenvectors stay strictly on their own span and are merely scaled by a scalar eigenvalue λ.',
        bulletPoints: [
          'The fundamental eigenvalue equation is A v = λ v for non-zero vector v.',
          'Rewriting as (A - λI)v = 0 shows that λ is an eigenvalue if and only if (A - λI) is singular.',
          'Therefore, eigenvalues are the roots of the characteristic polynomial det(A - λI) = 0.',
        ],
        keyInsight:
          'An n × n real symmetric matrix always has n real eigenvalues and a complete orthogonal eigenbasis (Spectral Theorem).',
      },
      {
        id: 'la-n2',
        heading: '2. Diagonalization & Fast Matrix Powers',
        summary:
          'When an n × n matrix A has n linearly independent eigenvectors, it can be factored as A = P D P⁻¹, decoupling coupled linear systems into independent scalar equations.',
        bulletPoints: [
          'Columns of P are the n linearly independent eigenvectors; diagonal entries of D are the matching eigenvalues.',
          'Matrix powers simplify dramatically: A^k = P D^k P⁻¹, avoiding repeated full matrix multiplications.',
          'Applications include Markov chain steady states, PCA covariance decomposition, and coupled differential equations.',
        ],
        keyInsight:
          'Having distinct eigenvalues guarantees diagonalizability, though repeated eigenvalues can still be diagonalizable if geometric multiplicity equals algebraic multiplicity.',
      },
    ],
    diagrams: [
      {
        id: 'diag-la-1',
        title: 'Eigen-Decomposition & Diagonalization Workflow',
        figureNumber: 'Figure 3.1',
        caption:
          'Algebraic procedure converting a square linear operator A into its decoupled spectral form P D P⁻¹.',
        type: 'flowchart',
        nodes: [
          {
            id: 'mat-a',
            label: 'Square Matrix A',
            sublabel: 'n × n Operator',
            description:
              'Start with a linear transformation matrix A acting on R^n or C^n.',
            column: 0,
            row: 1,
            tone: 'slate',
          },
          {
            id: 'char-poly',
            label: 'Characteristic Eq.',
            sublabel: 'det(A − λI) = 0',
            description:
              'Expand the determinant to form an n-th degree polynomial and solve for its roots λ₁, ..., λₙ.',
            column: 1,
            row: 1,
            tone: 'lavender',
          },
          {
            id: 'nullspace',
            label: 'Solve Nullspaces',
            sublabel: '(A − λᵢI)v = 0',
            description:
              'For each eigenvalue λᵢ, find basis vectors for the eigenspace N(A − λᵢI).',
            column: 2,
            row: 1,
            tone: 'blue',
          },
          {
            id: 'diag-res',
            label: 'Factor A = P D P⁻¹',
            sublabel: 'Decoupled Basis',
            description:
              'Assemble n independent eigenvectors into P and corresponding eigenvalues into diagonal matrix D.',
            column: 3,
            row: 1,
            tone: 'emerald',
          },
        ],
        edges: [
          { from: 'mat-a', to: 'char-poly', label: 'Shift −λI' },
          { from: 'char-poly', to: 'nullspace', label: 'Roots λᵢ' },
          { from: 'nullspace', to: 'diag-res', label: 'n Indep. vᵢ' },
        ],
      },
    ],
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Form and Solve the Characteristic Polynomial',
        inputState: 'Square matrix A (e.g., 2 × 2)',
        mechanism:
          'Subtract λ along the main diagonal and compute det(A - λI) = 0 to determine eigenvalues.',
        outputState: 'Eigenvalues λ₁, λ₂, ..., λₙ',
        formula: 'p(λ) = det(A − λI) = 0',
      },
      {
        stepNumber: 2,
        title: 'Extract Eigenvectors via Row Reduction',
        inputState: 'Each eigenvalue λᵢ substituted into (A - λᵢI)',
        mechanism:
          'Perform Gaussian elimination on (A - λᵢI)v = 0 to identify free variables and basis eigenvectors.',
        outputState: 'Eigenspace basis vectors v₁, ..., vₙ',
        formula: '(A − λᵢI) vᵢ = 0,  vᵢ ≠ 0',
      },
      {
        stepNumber: 3,
        title: 'Verify Independence & Assemble P and D',
        inputState: 'Eigenvector set {v₁, ..., vₙ}',
        mechanism:
          'Confirm all n eigenvectors are linearly independent so P is invertible, then write A = P D P⁻¹.',
        outputState: 'Diagonalized factorization ready for A^k = P D^k P⁻¹',
        formula: 'Aᵏ = P Dᵏ P⁻¹',
      },
    ],
    definitions: [
      {
        id: 'la-d1',
        term: 'Algebraic vs. Geometric Multiplicity',
        definition:
          'Algebraic multiplicity is the power of (λ - λᵢ) in the characteristic polynomial; geometric multiplicity is dim(N(A - λᵢI)).',
        contextExample:
          'A matrix is defective (non-diagonalizable) whenever geometric multiplicity < algebraic multiplicity for some λᵢ.',
        importance: 'Exam Frequent',
      },
      {
        id: 'la-d2',
        term: 'Spectral Theorem',
        definition:
          'Every real symmetric matrix (A = Aᵀ) can be orthogonally diagonalized as A = Q Λ Qᵀ with real eigenvalues.',
        contextExample:
          'Guarantees that Principal Component Analysis (PCA) on covariance matrices yields orthogonal principal axes.',
        importance: 'Core',
      },
    ],
    mcqs: [
      {
        id: 'la-q1',
        question:
          'What is the sum and product of all eigenvalues of any n × n matrix A (counted with algebraic multiplicity)?',
        options: [
          'Sum equals det(A); product equals trace(A)',
          'Sum equals trace(A); product equals det(A)',
          'Sum equals rank(A); product equals nullity(A)',
          'Both always equal 1 for invertible matrices',
        ],
        correctIndex: 1,
        explanation:
          'By Vieta’s formulas on the characteristic polynomial, the sum of eigenvalues equals the trace (sum of diagonal entries) and their product equals the determinant.',
        difficulty: 'Foundational',
      },
      {
        id: 'la-q2',
        question:
          'If λ = 0 is an eigenvalue of matrix A, which statement MUST be true?',
        options: [
          'A is the zero matrix',
          'A is symmetric',
          'A is singular (det(A) = 0 and not invertible)',
          'A has no real eigenvectors',
        ],
        correctIndex: 2,
        explanation:
          'Av = 0v = 0 for a non-zero eigenvector v means A has a non-trivial nullspace, so det(A) = 0 and A is not invertible.',
        difficulty: 'Foundational',
      },
    ],
    summary: {
      overview:
        'Eigenvalues and eigenvectors identify invariant axes along which a linear transformation acts as pure scalar scaling. Diagonalization converts complex coupled matrix operations into simple element-wise operations along the eigenbasis.',
      coreTakeaways: [
        'Solve det(A - λI) = 0 for eigenvalues, then solve (A - λI)v = 0 for eigenvectors.',
        'Trace(A) = sum of eigenvalues; det(A) = product of eigenvalues.',
        'Symmetric matrices always yield real eigenvalues and perpendicular eigenvectors.',
      ],
      revisionChecklist: [
        'Quickly check eigenvalue arithmetic using trace and determinant invariants.',
        'Distinguish algebraic multiplicity from geometric multiplicity on defective matrices.',
      ],
    },
    examQuestions: [
      {
        id: 'la-eq1',
        question:
          'Prove that eigenvectors corresponding to distinct eigenvalues of a real symmetric matrix A = Aᵀ are mutually orthogonal.',
        questionType: 'Short Answer',
        marks: 6,
        modelAnswer:
          'Let Av₁ = λ₁v₁ and Av₂ = λ₂v₂ with λ₁ ≠ λ₂. Consider λ₁(v₁ᵀv₂) = (Av₁)ᵀv₂ = v₁ᵀAᵀv₂ = v₁ᵀAv₂ = λ₂(v₁ᵀv₂). Thus (λ₁ - λ₂)(v₁ᵀv₂) = 0. Since λ₁ ≠ λ₂, we must have v₁ᵀv₂ = 0.',
        keyRubricPoints: [
          'Set up inner product λ₁(v₁ᵀv₂) = (Av₁)ᵀv₂ (2 pts)',
          'Use symmetry Aᵀ = A to shift A onto v₂ (2 pts)',
          'Conclude v₁ᵀv₂ = 0 using λ₁ ≠ λ₂ (2 pts)',
        ],
      },
    ],
  },
  {
    id: 'mat-monetary-policy',
    title: 'Monetary Policy Transmission & Inflation Dynamics',
    subject: 'Economics',
    topic: 'Macroeconomics & Central Banking',
    level: 'Exam Prep',
    createdAt: 'Dec 10, 2026',
    readTimeMinutes: 9,
    isPreviewSample: true,
    sources: {
      pdfNames: ['Macroeconomics_Central_Bank_Transmission_Summary.pdf'],
    },
    notes: [
      {
        id: 'ec-n1',
        heading: '1. Policy Rates and the Interest Rate Channel',
        summary:
          'Central banks adjust short-term nominal policy rates to influence real borrowing costs, investment demand, and aggregate output across the economy.',
        bulletPoints: [
          'Because prices and inflation expectations adjust sluggishly in the short run, raising nominal rates raises real interest rates (Fisher relation).',
          'Higher real rates increase the cost of capital for business investment and mortgage financing, moderating aggregate demand.',
          'Open market operations and interest on reserve balances anchor short-term interbank rates inside the target corridor.',
        ],
        keyInsight:
          'Monetary policy acts with long and variable lags—typically 4 to 6 quarters before peak impact on core inflation.',
      },
    ],
    diagrams: [
      {
        id: 'diag-ec-1',
        title: 'Central Bank Rate Transmission Mechanism',
        figureNumber: 'Figure 4.1',
        caption:
          'How a policy rate hike propagates through financial conditions, aggregate demand, and core price levels.',
        type: 'flowchart',
        nodes: [
          {
            id: 'rate',
            label: 'Policy Rate Hike',
            sublabel: 'Central Bank',
            description:
              'Central bank raises the overnight target rate to tighten liquidity.',
            column: 0,
            row: 1,
            tone: 'lavender',
          },
          {
            id: 'credit',
            label: 'Credit & Yields',
            sublabel: 'Real Rates Rise',
            description:
              'Bond yields, corporate loans, and mortgage rates reprice upward; domestic currency appreciates.',
            column: 1,
            row: 1,
            tone: 'blue',
          },
          {
            id: 'demand',
            label: 'Aggregate Demand',
            sublabel: 'C + I + NX Moderates',
            description:
              'Household consumption, capital expenditure, and net exports cool down.',
            column: 2,
            row: 1,
            tone: 'slate',
          },
          {
            id: 'cpi',
            label: 'Inflation Stability',
            sublabel: 'Target Anchor',
            description:
              'Narrowing output gap eases wage-price pressures and anchors long-run inflation expectations.',
            column: 3,
            row: 1,
            tone: 'emerald',
          },
        ],
        edges: [
          { from: 'rate', to: 'credit', label: 'Repricing' },
          { from: 'credit', to: 'demand', label: 'Tighter Credit' },
          { from: 'demand', to: 'cpi', label: '4–6 Quarters' },
        ],
      },
    ],
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Adjust Short-Term Policy Rate',
        inputState: 'Inflation above target and positive output gap',
        mechanism:
          'Monetary policy committee raises the nominal policy rate according to Taylor-rule principles (increasing nominal rates more than one-for-one with inflation).',
        outputState: 'Higher real interest rate r = i - πᵉ',
        formula: 'r = i − πᵉ',
      },
      {
        stepNumber: 2,
        title: 'Cooling Aggregate Expenditure',
        inputState: 'Elevated real borrowing costs and stronger exchange rate',
        mechanism:
          'Firms postpone marginal capital projects and households increase saving relative to debt-financed consumption.',
        outputState: 'Reduced output gap and moderated core inflation',
        formula: 'Y = C(Y, r) + I(r) + G + NX(e)',
      },
    ],
    definitions: [
      {
        id: 'ec-d1',
        term: 'Taylor Principle',
        definition:
          'The rule that a central bank should raise nominal interest rates by more than one percentage point for every one percentage point rise in inflation.',
        contextExample:
          'Ensures the real interest rate rises during inflationary episodes to stabilize demand.',
        importance: 'Core',
      },
    ],
    mcqs: [
      {
        id: 'ec-q1',
        question:
          'According to the Fisher equation, if nominal interest rates rise from 4% to 6% while expected inflation stays constant at 2%, what happens to the real interest rate?',
        options: [
          'It falls from 2% to 0%',
          'It stays unchanged at 2%',
          'It rises from 2% to 4%',
          'It rises from 6% to 8%',
        ],
        correctIndex: 2,
        explanation:
          'Using the approximation r ≈ i - πᵉ, the real rate increases from (4% - 2% = 2%) to (6% - 2% = 4%).',
        difficulty: 'Foundational',
      },
    ],
    summary: {
      overview:
        'Central banks steer inflation and output by adjusting short-term policy rates, transmitting through real borrowing costs, asset prices, and exchange rates with lagged macroeconomic effects.',
      coreTakeaways: [
        'Real interest rates—not nominal rates alone—drive investment and saving decisions.',
        'Credible inflation targets anchor wage and price-setting expectations.',
      ],
      revisionChecklist: [
        'Explain the Fisher equation and Taylor Principle clearly.',
        'Trace all three transmission channels: interest rate, credit, and exchange rate.',
      ],
    },
    examQuestions: [
      {
        id: 'ec-eq1',
        question:
          'Explain why anchored inflation expectations reduce the output cost of disinflation for a central bank.',
        questionType: 'Short Answer',
        marks: 5,
        modelAnswer:
          'When firms and workers believe the central bank will return inflation to target, they moderate price and wage increases proactively. This shifts the short-run Phillips curve downward faster, achieving lower inflation with a smaller rise in unemployment.',
        keyRubricPoints: [
          'Link credibility to forward-looking wage/price setting (2 pts)',
          'Reference downward shift in short-run Phillips curve / smaller sacrifice ratio (3 pts)',
        ],
      },
    ],
  },
];

export function createWorkflowStagesTemplate(hasYoutube: boolean, hasPdfOrDrive: boolean): WorkflowStageState[] {
  return [
    {
      id: 'request_received',
      order: 1,
      label: 'Request received',
      componentName: 'FastAPI Router',
      description: 'Validates payload schema, subject metadata, academic level, and requested study sections.',
      status: 'pending',
      durationMs: null,
      detailMessage: 'Waiting to receive generation job payload.',
      endpointRef: 'POST /api/v1/materials/generate',
    },
    {
      id: 'youtube_transcript',
      order: 2,
      label: 'YouTube transcript extraction',
      componentName: 'YouTubeTranscriptLoader',
      description: 'Fetches timed lecture captions and normalizes speaker paragraphs for downstream chunking.',
      status: hasYoutube ? 'pending' : 'skipped',
      durationMs: null,
      detailMessage: hasYoutube
        ? 'Queued for caption extraction and timestamp cleaning.'
        : 'Skipped — no YouTube URL attached to this request.',
      endpointRef: 'langchain_community.document_loaders.YoutubeLoader',
    },
    {
      id: 'google_drive_pdf',
      order: 3,
      label: 'Google Drive PDF extraction',
      componentName: 'PyPDFLoader / DriveLoader',
      description: 'Extracts text blocks, headings, and figure captions from uploaded PDFs or Drive files.',
      status: hasPdfOrDrive ? 'pending' : 'skipped',
      durationMs: null,
      detailMessage: hasPdfOrDrive
        ? 'Queued for PDF text parsing and layout segmentation.'
        : 'Skipped — no PDF or Google Drive document attached.',
      endpointRef: 'langchain_community.document_loaders.PyPDFLoader',
    },
    {
      id: 'content_processing',
      order: 4,
      label: 'Content processing',
      componentName: 'RecursiveCharacterTextSplitter',
      description: 'Deduplicates overlapping source material, splits into semantic chunks, and builds context windows.',
      status: 'pending',
      durationMs: null,
      detailMessage: 'Waiting for extracted source documents.',
      endpointRef: 'RecursiveCharacterTextSplitter(chunk_size=1200, overlap=180)',
    },
    {
      id: 'gemini_analysis',
      order: 5,
      label: 'Gemini AI analysis',
      componentName: 'ChatGoogleGenerativeAI',
      description: 'Identifies core concepts, causal chains for diagrams, glossary terms, and high-yield exam topics.',
      status: 'pending',
      durationMs: null,
      detailMessage: 'Waiting for processed context chunks.',
      endpointRef: 'LangChain LCEL Analysis Chain',
    },
    {
      id: 'material_generation',
      order: 6,
      label: 'Study material generation',
      componentName: 'Structured Output Parser',
      description: 'Synthesizes structured notes, diagram graph nodes, step-by-step guides, 4-option MCQs, and rubrics.',
      status: 'pending',
      durationMs: null,
      detailMessage: 'Waiting for conceptual outline.',
      endpointRef: 'PydanticOutputParser[StudyMaterialSchema]',
    },
    {
      id: 'final_output',
      order: 7,
      label: 'Final output',
      componentName: 'Response Serializer',
      description: 'Persists structured JSON artifact and publishes the finished study guide to the viewer.',
      status: 'pending',
      durationMs: null,
      detailMessage: 'Ready to package final output payload.',
      endpointRef: 'GET /api/v1/workflows/{job_id}',
    },
  ];
}

export function buildPreviewMaterialFromDraft(params: {
  subject: SubjectCategory;
  topic: string;
  level: AcademicLevel;
  youtubeUrl: string;
  pdfNames: string[];
}): StudyMaterial {
  const cleanTopic = params.topic.trim() || `${params.subject} Core Foundations`;
  const id = `mat-preview-${Date.now()}`;
  const today = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    id,
    title: cleanTopic,
    subject: params.subject,
    topic: cleanTopic,
    level: params.level,
    createdAt: today,
    readTimeMinutes: 10,
    isPreviewSample: true,
    sources: {
      youtubeUrl: params.youtubeUrl.trim() || undefined,
      youtubeTitle: params.youtubeUrl.trim() ? `Lecture Source: ${cleanTopic}` : undefined,
      pdfNames: params.pdfNames,
    },
    notes: [
      {
        id: `${id}-n1`,
        heading: `1. Core Principles of ${cleanTopic}`,
        summary: `This structured preview outline organizes the foundational principles of ${cleanTopic} for ${params.level} study. Connect your Python FastAPI backend to replace preview scaffolding with live LangChain + Gemini extraction from your attached sources.`,
        bulletPoints: [
          `Defines primary terminology, governing models, and domain boundaries within ${params.subject}.`,
          'Connects theoretical mechanisms to measurable real-world or experimental outcomes.',
          'Highlights common misconceptions tested on midterm and final examinations.',
        ],
        keyInsight: `Mastering ${cleanTopic} starts by distinguishing first-principle mechanisms from surface-level memorization.`,
      },
      {
        id: `${id}-n2`,
        heading: '2. Mechanisms, Constraints & Trade-Offs',
        summary:
          'Synthesizes how system variables interact under steady-state versus boundary conditions so you can reason through novel application problems.',
        bulletPoints: [
          'Maps input parameters directly to intermediate states and observable outputs.',
          'Identifies limiting factors, edge cases, and failure modes under high load or perturbation.',
          'Compares classical formulations against modern extensions covered in lecture.',
        ],
        keyInsight:
          'Exam application questions almost always perturb a single constraint and ask how downstream outputs adapt.',
      },
    ],
    diagrams: [
      {
        id: `${id}-diag1`,
        title: `${cleanTopic}: Conceptual Process Flowchart`,
        figureNumber: 'Figure 1.1',
        caption: `Preview diagram mapping inputs, core transformation mechanisms, and verified outputs for ${cleanTopic}.`,
        type: 'flowchart',
        nodes: [
          {
            id: 'src',
            label: 'Initial Conditions',
            sublabel: 'Domain Inputs',
            description: `Baseline parameters and assumptions establishing the starting state for ${cleanTopic}.`,
            column: 0,
            row: 1,
            tone: 'slate',
          },
          {
            id: 'core',
            label: 'Primary Mechanism',
            sublabel: params.subject,
            description: `Central governing process transforming inputs according to the laws of ${cleanTopic}.`,
            column: 1,
            row: 1,
            tone: 'lavender',
          },
          {
            id: 'reg',
            label: 'Feedback & Bounds',
            sublabel: 'Constraint Check',
            description:
              'Boundary constraints, conservation rules, or regulatory loops controlling system equilibrium.',
            column: 2,
            row: 1,
            tone: 'blue',
          },
          {
            id: 'out',
            label: 'Observable Outcome',
            sublabel: 'Verified Result',
            description:
              'Measurable steady-state output or analytical conclusion evaluated in exams.',
            column: 3,
            row: 1,
            tone: 'emerald',
          },
        ],
        edges: [
          { from: 'src', to: 'core', label: 'Input' },
          { from: 'core', to: 'reg', label: 'Transform' },
          { from: 'reg', to: 'out', label: 'Converge' },
        ],
      },
    ],
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Identify Given Variables & Assumptions',
        inputState: `Problem statement within ${cleanTopic}`,
        mechanism:
          'Separate known constants, boundary conditions, and target quantities before applying formulas or frameworks.',
        outputState: 'Structured parameter specification',
      },
      {
        stepNumber: 2,
        title: 'Apply Core Governing Relationship',
        inputState: 'Validated assumptions and domain parameters',
        mechanism:
          'Trace causal dependencies step-by-step, verifying unit consistency or logical invariants at each transition.',
        outputState: 'Intermediate analytical derivation',
      },
      {
        stepNumber: 3,
        title: 'Verify Edge Cases & Interpret Result',
        inputState: 'Derived answer or conclusion',
        mechanism:
          'Check limiting cases (zero, infinity, equilibrium) to confirm the physical or theoretical sign and magnitude make sense.',
        outputState: 'Exam-ready verified solution',
      },
    ],
    definitions: [
      {
        id: `${id}-d1`,
        term: `${cleanTopic} Framework`,
        definition: `The structured conceptual model used in ${params.subject} to analyze relationships between inputs, governing mechanisms, and outputs.`,
        contextExample: `Referenced throughout ${params.level} coursework and problem sets on ${cleanTopic}.`,
        importance: 'Core',
      },
      {
        id: `${id}-d2`,
        term: 'Boundary Condition',
        definition:
          'A constraint imposed at the limits of a system that determines the unique valid behavior or solution.',
        contextExample:
          'Checking boundary conditions immediately eliminates implausible multiple-choice distractors.',
        importance: 'Exam Frequent',
      },
    ],
    mcqs: [
      {
        id: `${id}-q1`,
        question: `When analyzing a novel ${params.subject} problem on ${cleanTopic}, what is the most reliable first step before applying a derived formula?`,
        options: [
          'Memorize numerical constants without checking units',
          'Verify whether the system satisfies the underlying assumptions and boundary conditions',
          'Ignore intermediate states and extrapolate directly from the conclusion',
          'Assume linear behavior across every operating range',
        ],
        correctIndex: 1,
        explanation:
          'Every model relies on explicit assumptions; verifying boundary conditions ensures the chosen theorem or mechanism validly applies.',
        difficulty: 'Foundational',
      },
      {
        id: `${id}-q2`,
        question: `Which study strategy best prepares you for conceptual application questions on ${cleanTopic}?`,
        options: [
          'Re-reading highlighted definitions passively without self-testing',
          'Tracing how perturbing one input variable propagates through the mechanism diagram to the final output',
          'Skipping worked step-by-step derivations',
          'Studying only the chapter title summary',
        ],
        correctIndex: 1,
        explanation:
          'Active causal tracing across mechanisms builds transferable understanding needed for unseen exam scenarios.',
        difficulty: 'Intermediate',
      },
    ],
    summary: {
      overview: `This preview study guide frames ${cleanTopic} (${params.subject} · ${params.level}) into structured notes, an interactive conceptual diagram, step-by-step workflows, definitions, practice MCQs, and exam rubrics. Connect a live Python FastAPI backend to populate these sections automatically from your YouTube transcripts and PDF documents.`,
      coreTakeaways: [
        'Anchor every concept in its governing assumptions and mechanism flow.',
        'Use the interactive diagram and 4-option MCQs to actively test recall.',
        'Export the full guide as a formatted PDF from the Study Material Viewer.',
      ],
      revisionChecklist: [
        `Review all core notes and key insights for ${cleanTopic}.`,
        'Walk through each step-by-step mechanism without peeking at the output.',
        'Complete the practice MCQs and compare your written answers against the exam rubrics.',
      ],
    },
    examQuestions: [
      {
        id: `${id}-eq1`,
        question: `Explain the core mechanism underlying ${cleanTopic} and describe how changing a key boundary constraint alters the final outcome.`,
        questionType: 'Long Answer',
        marks: 8,
        modelAnswer: `A complete response defines the primary mechanism of ${cleanTopic}, traces the sequence from initial inputs through intermediate regulatory or structural stages, and clearly justifies how perturbing a boundary constraint shifts the equilibrium output.`,
        keyRubricPoints: [
          'Accurate definition of core mechanism and variables (3 pts)',
          'Clear step-by-step causal chain from input to output (3 pts)',
          'Logical analysis of a perturbed boundary condition (2 pts)',
        ],
      },
    ],
  };
}
