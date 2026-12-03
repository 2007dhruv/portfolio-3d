/**
 * Portfolio Configuration & Data Science Projects — Dhruv Gohel (DG)
 * ------------------------------------------------------------------
 * Update your social/coding profile URLs below and replace or add projects
 * in `PROJECTS` as you complete them over the next 2 months.
 * Even with 4–6 projects, the 3D rings automatically tile smoothly.
 */

export const SITE_CONFIG = {
  brand: 'DG.',
  fullName: 'Dhruv Gohel',
  heroName: 'Dhruv',
  heroRolePrefix: 'A',
  heroRoleEmphasis: 'data',
  heroRoleSuffix: 'scientist.',
  leftBio:
    'Data Science & Machine Learning practitioner turning raw datasets into predictive models, clean pipelines, and interactive insights.',
  rightBio:
    'Building end-to-end ML, NLP, and analytics projects across Python, SQL, Scikit-learn, PyTorch, and modern web dashboards.',
  email: 'dhruv.gohel@example.com',
  availability: 'Open to Data Science & ML Internships / Roles',
  about: {
    headline: 'Turning noisy data into clear, actionable decisions.',
    bio: "I'm Dhruv Gohel (DG), a Data Science enthusiast focused on exploratory data analysis, predictive modeling, and applied machine learning. Over the next two months, I am actively shipping end-to-end projects spanning churn prediction, computer vision, and RAG-powered NLP applications.",
    focusAreas: [
      'Exploratory Data Analysis & Feature Engineering',
      'Supervised & Unsupervised Machine Learning',
      'Deep Learning & NLP / LLM Workflows',
      'Interactive Dashboards & Model Deployment',
    ],
    skills: [
      'Python',
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'PyTorch',
      'SQL',
      'Matplotlib / Seaborn',
      'Power BI',
      'FastAPI',
      'Git & GitHub',
    ],
    roadmapNote:
      'Currently shipping a 60-day Data Science build sprint — adding new live repositories, Kaggle notebooks, and deployed demos every two weeks.',
  },
  // Replace these URLs with your actual profile links
  socials: [
    { label: 'LinkedIn', platform: 'linkedin', handle: '/in/dhruv-gohel07', href: 'https://www.linkedin.com/in/dhruv-gohel07/' },
    { label: 'GitHub', platform: 'github', handle: '@2007dhruv', href: 'https://github.com/2007dhruv' },
    { label: 'Kaggle', platform: 'kaggle', handle: 'kaggle.com/dhruvgohel', href: 'https://www.kaggle.com/' },
    { label: 'LeetCode', platform: 'leetcode', handle: 'leetcode.com/u/DhruvGohel03', href: 'https://leetcode.com/u/DhruvGohel03/' },
    { label: 'HackerRank', platform: 'hackerrank', handle: 'hackerrank.com/dhruvgohel', href: 'https://www.hackerrank.com/' },
  ],
};

export const PROJECTS = [
  {
    id: 'customer-churn-ml',
    title: 'ChurnSense ML',
    subtitle: 'Customer Churn Prediction & SHAP Explainability',
    category: 'Machine Learning',
    status: 'Featured Template',
    year: '2026',
    client: 'Telecom Analytics',
    headline: 'Predicting churn before customers leave',
    subheadline: 'XGBoost + SHAP feature attribution with FastAPI scoring',
    palette: ['#04152b', '#0b4f8a', '#38bdf8', '#e0f2fe'],
    theme: 'ocean-arch',
    stats: [
      { label: 'ROC-AUC', value: '0.91' },
      { label: 'Features', value: '24' },
      { label: 'Recall', value: '88%' },
    ],
    description:
      'End-to-end classification pipeline predicting subscription churn from behavioral and billing cohorts. Includes SMOTE class balancing, hyperparameter tuning, SHAP waterfall explanations, and a lightweight inference API.',
    deliverables: ['Python & Pandas', 'XGBoost', 'SHAP Explainability', 'FastAPI'],
    liveUrl: 'https://github.com/2007dhruv',
  },
  {
    id: 'eda-retail-pulse',
    title: 'RetailPulse EDA',
    subtitle: 'E-Commerce Cohort & RFM Segmentation',
    category: 'Data Analytics',
    status: 'Featured Template',
    year: '2026',
    client: 'Retail Dataset Study',
    headline: 'Uncovering high-value customer cohorts',
    subheadline: 'RFM clustering and interactive revenue retention heatmaps',
    palette: ['#052124', '#0f766e', '#2dd4bf', '#ccfbf1'],
    theme: 'kinetic-wave',
    stats: [
      { label: 'Records', value: '540K+' },
      { label: 'Clusters', value: '5 RFM' },
      { label: 'Lift Target', value: '+22%' },
    ],
    description:
      'Deep exploratory data analysis on transactional retail logs using SQL window functions, K-Means RFM segmentation, and cohort retention matrices to surface actionable marketing segments.',
    deliverables: ['SQL Analytics', 'K-Means Clustering', 'Seaborn / Plotly', 'Executive Report'],
    liveUrl: 'https://www.kaggle.com/',
  },
  {
    id: 'rag-doc-copilot',
    title: 'DocuMind RAG',
    subtitle: 'Domain Q&A with Vector Embeddings & LLMs',
    category: 'NLP & GenAI',
    status: 'In Progress • 60-Day Sprint',
    year: '2026',
    client: 'Upcoming Build (Month 1)',
    headline: 'Grounded answers from technical PDFs',
    subheadline: 'Chunked semantic retrieval with citation verification',
    palette: ['#15092b', '#7c3aed', '#e879f9', '#fdf4ff'],
    theme: 'synth-spectrum',
    stats: [
      { label: 'Sprint Target', value: 'Week 3' },
      { label: 'Vector Index', value: 'FAISS' },
      { label: 'Eval Metric', value: 'RAGAS' },
    ],
    description:
      'Building a retrieval-augmented generation pipeline for querying research papers and technical reports with hybrid BM25 + dense vector search and automated hallucination checks.',
    deliverables: ['Sentence Transformers', 'FAISS / Chroma', 'LangChain', 'Streamlit UI'],
    liveUrl: 'https://github.com/2007dhruv',
  },
  {
    id: 'demand-forecast-ts',
    title: 'ForecastGrid',
    subtitle: 'Multi-Horizon Time-Series Demand Forecasting',
    category: 'Time Series & Forecasting',
    status: 'In Progress • 60-Day Sprint',
    year: '2026',
    client: 'Upcoming Build (Month 1)',
    headline: 'Modeling seasonality and supply spikes',
    subheadline: 'Comparing Prophet, LightGBM, and LSTM baselines',
    palette: ['#130b05', '#9a3412', '#f97316', '#fff7ed'],
    theme: 'orbital-ring',
    stats: [
      { label: 'Sprint Target', value: 'Week 5' },
      { label: 'Horizons', value: '7 / 30d' },
      { label: 'Target MAPE', value: '< 8.5%' },
    ],
    description:
      'Time-series forecasting benchmark evaluating lag features, rolling statistics, holiday regressors, and walk-forward cross-validation to minimize inventory stockouts.',
    deliverables: ['Time-Series CV', 'LightGBM', 'Prophet', 'Error Diagnostics'],
    liveUrl: 'https://github.com/2007dhruv',
  },
  {
    id: 'vision-defect-cnn',
    title: 'SpecCheck Vision',
    subtitle: 'Surface Defect Detection with PyTorch CNNs',
    category: 'Computer Vision',
    status: 'Planned • Month 2',
    year: '2026',
    client: 'Upcoming Build (Month 2)',
    headline: 'Automated visual inspection at the edge',
    subheadline: 'Transfer learning with Grad-CAM defect heatmaps',
    palette: ['#070b14', '#1e3a8a', '#60a5fa', '#f8fafc'],
    theme: 'prism-cards',
    stats: [
      { label: 'Sprint Target', value: 'Week 7' },
      { label: 'Backbone', value: 'ResNet / ViT' },
      { label: 'Explainability', value: 'Grad-CAM' },
    ],
    description:
      'Upcoming computer vision project fine-tuning pretrained CNN/ViT backbones on industrial inspection imagery, paired with Grad-CAM overlays to localize surface defects.',
    deliverables: ['PyTorch', 'Data Augmentation', 'Grad-CAM', 'ONNX Export'],
    liveUrl: 'https://github.com/2007dhruv',
  },
  {
    id: 'credit-risk-scoring',
    title: 'RiskLens Score',
    subtitle: 'Interpretable Credit Default Risk Modeling',
    category: 'FinTech & Tabular ML',
    status: 'Planned • Month 2',
    year: '2026',
    client: 'Upcoming Build (Month 2)',
    headline: 'Transparent risk scoring for tabular finance',
    subheadline: 'Calibrated probabilities with WoE & scorecard logic',
    palette: ['#061326', '#1d4ed8', '#38bdf8', '#f0f9ff'],
    theme: 'fluid-grid',
    stats: [
      { label: 'Sprint Target', value: 'Week 8' },
      { label: 'Calibration', value: 'Isotonic' },
      { label: 'Fairness', value: 'Audited' },
    ],
    description:
      'Planned financial risk model combining Weight-of-Evidence encoding, calibrated logistic & gradient-boosted ensembles, and fairness checks across borrower segments.',
    deliverables: ['Feature Selection', 'Calibration Curves', 'Scikit-learn', 'Model Card'],
    liveUrl: 'https://github.com/2007dhruv',
  },
];
