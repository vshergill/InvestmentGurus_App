import { AnalysisData } from '../../types';

export const SAMPLE_REPORTS: Record<string, AnalysisData> = {
    NVDA: {
        ticker: "NVDA",
        companyName: "NVIDIA Corporation",
        currentPrice: "$185.81",
        date: "January 15, 2026",
        lastUpdated: "January 15, 2026",
        consensus: "The market is pricing in a 'Compute Monopoly' era, assuming NVIDIA remains the sole arbiter of AI scale through 2027. Expectations bake in a 40% CAGR for Data Center revenue and structural dominance in the inference layer via the Vera Rubin architecture rollout.",
        mispricedVariables: [
            {
                name: "Inference-to-Training Mix Pivot",
                bullCase: "Software-defined networking and CUDA-X libraries create higher switching costs in inference than training, protecting margins as models stabilize.",
                bearCase: "The shift to stable, smaller models favors ASIC-based inference (TPUs/LPU) which offer 3x better TCO for specific workloads like LLM token generation.",
                probability: "High",
                pricingError: "Underpriced",
                rank: 1
            },
            {
                name: "Sovereign AI CAPEX Resiliency",
                bullCase: "Non-hyperscale demand (Nation-states) creates a 'floor' for Blackwell/Rubin demand that is independent of Silicon Valley venture cycles.",
                bearCase: "Budgetary constraints and local regulatory 'GPU Sovereignty' laws slow global deployment, leading to inventory build-up in EMEA channels.",
                probability: "Medium",
                pricingError: "Underpriced",
                rank: 2
            },
            {
                name: "HBM4 Supply Chain Verticality",
                bullCase: "Exclusive co-design with SK Hynix on HBM4 integration creates a 12-month lead time advantage that competitors cannot buy their way out of.",
                bearCase: "Yield issues at the 3nm/2nm transition at TSMC force allocation cuts, preventing NVIDIA from hitting the 'blue sky' revenue targets for 2027.",
                probability: "High",
                pricingError: "Fair",
                rank: 3
            },
            {
                name: "Enterprise Edge AI Adoption",
                bullCase: "NVIDIA AI Enterprise (software) becomes the de-facto OS for corporate private clouds, shifting revenue from one-time hardware to recurring 'tax'.",
                bearCase: "Open-source stacks (PyTorch/Triton) successfully abstract the hardware layer, commoditizing enterprise GPU clusters over time.",
                probability: "Low",
                pricingError: "Overpriced",
                rank: 4
            }
        ],
        failureModes: [
            {
                trigger: "Hyperscale 'Efficiency' Pivot",
                impact: "Cloud Service Providers (CSPs) stop the 'arms race' and optimize existing clusters, causing a 30% drop in new-order bookings.",
                horizon: "12-18 Months",
                pricedIn: "No"
            },
            {
                trigger: "Rubin Architecture Yield Failure",
                impact: "Thermal throttling issues in the multi-die interconnect force a redesign, losing the 2026 refresh cycle to the AMD MI400.",
                horizon: "6-9 Months",
                pricedIn: "Partially"
            },
            {
                trigger: "AI ROI Stagnation",
                impact: "Enterprises fail to monetize LLM features, leading to a massive contraction in infrastructure budgets as 'AI Hype' fades.",
                horizon: "18-24 Months",
                pricedIn: "No"
            }
        ],
        scenarios: [
            {
                name: "Base Case",
                assumptions: "Data center growth moderates to 25%; CUDA moat holds in inference; HBM supply remains tight but manageable.",
                probability: 50,
                returnRange: "+15% / -10%"
            },
            {
                name: "Upside Case (Universal Compute)",
                assumptions: "Sovereign AI and Robotics (Physical AI) drive a second wave of demand; Gross Margins expand to 78% on software mix.",
                probability: 25,
                returnRange: "+55%"
            },
            {
                name: "Downside Case (ASIC Convergence)",
                assumptions: "Hyperscalers move 40% of internal workloads to custom silicon; trade restrictions on 'Vera Rubin' class chips expand globally.",
                probability: 25,
                returnRange: "-45%"
            }
        ],
        validityScore: {
            competitivePosition: 8,
            competitivePositionReasoning: "CUDA's 4-million developer head-start creates a structural gravity that open-source alternatives haven't escaped yet.",
            structuralMoat: 8,
            structuralMoatReasoning: "The NVLink/InfiniBand networking layer is the 'hidden moat'—scaling clusters is now a networking problem, not just a chip problem.",
            earningsVisibility: 6,
            earningsVisibilityReasoning: "While backlog is massive, it is concentrated in 5 customers. One budget pivot at Redmond or Mountain View is a systemic risk.",
            balanceSheetResilience: 9,
            balanceSheetResilienceReasoning: "Unprecedented FCF margins and a massive cash hoard make them the most resilient balance sheet in semis.",
            narrativeFragility: 7,
            narrativeFragilityReasoning: "The stock is currently the 'Proxy for AI'. If the narrative shifts from 'Exponential Growth' to 'Cyclical Tech', the multiple will halve.",
            weightedAverage: 7.6
        },
        inversionCheck: {
            scenario: "The Efficiency Ceiling. Growth stall as CSPs (AWS/Azure/GCP) shift from the 'AI Arms Race' to 'Cluster Optimization,' treating Blackwell not as a necessity, but as a luxury component.",
            trigger: "Three consecutive quarters of declining data center unit volume, even as ASPs hold steady, signaling demand saturation.",
            watchItem: "Hyperscale CAPEX allocation to first-party ASIC projects (TPU/Inferentia) exceeding 40% of total compute spend.",
            hiddenRisk: "NVLink Domination. The same networking moat that currently locks in customers becomes a 'Single-Vendor Trap' that triggers aggressive global antitrust decoupling."
        },
        disconfirmingEvidence: [
            "Microsoft or Meta reducing their 2026 Infrastructure CAPEX guidance by more than 15%.",
            "AMD MI400 benchmarks showing a 30% TCO advantage for Llama-4 inference classes.",
            "Quarterly inventory-to-sales ratio increasing for three consecutive quarters.",
            "Any antitrust action specifically targeting the CUDA software bundling."
        ],
        mispricingScore: {
            score: 42,
            label: "Grounded Growth",
            buckets: [
                { name: "Growth Assumptions", marketAssumption: "40% CAGR", assessment: "High, but justified by sovereign demand", score: 2 },
                { name: "Margin Assumptions", marketAssumption: "76% Gross Margin", assessment: "HBM4 costs will create slight pressure", score: 3 },
                { name: "Competitive Assumptions", marketAssumption: "90% Market Share", assessment: "Market is underestimating ASIC penetration", score: 3 },
                { name: "Execution & Timeline Assumptions", marketAssumption: "Annual architecture cadence", assessment: "NVIDIA execution is the industry gold standard", score: 1 },
                { name: "Exogenous Risks", marketAssumption: "Status quo geopolitics", assessment: "Taiwan concentration is a binary risk factor", score: 4 }
            ],
            factorsToReduceScore: ["Buyback acceleration", "NVLink networking dominance"],
            factorsToIncreaseScore: ["Foundry concentration", "Hyperscale insourcing velocity"]
        },
        sources: [
            { title: "NVIDIA GTC 2026: The Vera Rubin Launch Keynote", uri: "https://nvidia.com/gtc" },
            { title: "Jefferies: The Second Wave of AI - Sovereign Clouds", uri: "https://jefferies.com/research" },
            { title: "Bernstein: Semis Cycle vs Structural Shift", uri: "https://bernstein.com" },
            { title: "TSMC: Advanced Packaging Capacity Forecast 2026", uri: "https://tsmc.com" },
            { title: "KeyBanc: Cloud CAPEX Tracking - Q1 Update", uri: "https://keybanc.com" }
        ]
    },
    TSLA: {
        ticker: "TSLA",
        companyName: "Tesla, Inc.",
        currentPrice: "$438.57",
        date: "January 15, 2026",
        lastUpdated: "January 15, 2026",
        consensus: "The market is sharply bifurcated between 'Auto OEM' (valued at 20x P/E) and 'Physical AI Leader' (valued at tech-multiples). Current valuation implies a successful 'L4' FSD rollout in at least two major geographies by mid-2026 and the launch of the 'Unboxed' platform aimed at a $25k price point.",
        mispricedVariables: [
            {
                name: "Real-World AI Data Moat Convergence",
                bullCase: "Tesla's 6-billion miles of video data creates a 'data flywheel' that competitors using simulation (WAYMO) or limited fleets cannot catch, leading to FSD licensing revenue by late 2026.",
                bearCase: "Neural-scaling laws for end-to-end AI hit diminishing returns; edge cases in urban environments remain unsolvable without LIDAR, capping FSD reliability at L2+.",
                probability: "High",
                pricingError: "Underpriced",
                rank: 1
            },
            {
                name: "Unboxed Process Manufacturing Alpha",
                bullCase: "The 40% reduction in COGS from the 'Unboxed' process allows Tesla to maintain 20% gross margins on a $25k vehicle, effectively ending the Chinese EV price war.",
                bearCase: "Vertical integration complexity on the next-gen platform leads to another 'Production Hell' cycle, delaying volume scaling until late 2027 and stressing the balance sheet.",
                probability: "Medium",
                pricingError: "Fair",
                rank: 2
            },
            {
                name: "Energy Storage (Megapack) Margin Mix",
                bullCase: "Energy segment margins surpass 30% as global grid stability becomes the primary bottleneck for AI data center expansion, making Tesla a 'Utility Super-Play'.",
                bearCase: "LFP battery commoditization and oversupply from CATL/BYD force Tesla to cut Megapack prices, eroding the 'Green Energy' premium.",
                probability: "Low",
                pricingError: "Underpriced",
                rank: 3
            },
            {
                name: "Optimus Gen-3 Industrial Utility",
                bullCase: "First 1,000 Optimus units deployed in Tesla factories by Q4 2026, proving 24/7 labor replacement capability and justifying a massive 'Robotics' terminal value.",
                bearCase: "Actuator reliability and dexterity issues limit Optimus to 'glorified forklift' duties; timeline for meaningful labor replacement extends to 2030+.",
                probability: "High",
                pricingError: "Overpriced",
                rank: 4
            }
        ],
        failureModes: [
            {
                trigger: "FSD Regulatory 'Hard Block'",
                impact: "NHTSA or EU regulators mandate LIDAR-style redundancy; Tesla's vision-only stack requires multi-billion dollar hardware retrofits.",
                horizon: "12 Months",
                pricedIn: "No"
            },
            {
                trigger: "Chinese Domestic Protectionism",
                impact: "BYD and Xiaomi successfully lobbied for national security restrictions on Tesla's FSD data collection in China, killing the growth narrative in their #2 market.",
                horizon: "6-12 Months",
                pricedIn: "Partially"
            },
            {
                trigger: "Key Person Risk Event",
                impact: "Elon Musk's multi-company CEO structure leads to a documented 'negligence' filing or departure, triggering a valuation collapse to industrial peer multiples.",
                horizon: "Immediate",
                pricedIn: "No"
            }
        ],
        scenarios: [
            {
                name: "Base Case",
                assumptions: "Deliveries grow 15%; FSD v13 achieves 1,000 miles between interventions; Next-gen platform launch in Q3 2026.",
                probability: 45,
                returnRange: "+10% / -20%"
            },
            {
                name: "Upside Case (The Master Plan 4)",
                assumptions: "Robotaxi fleet launch and FSD licensing to one major OEM (e.g., Ford/VW); Optimus proves general-purpose utility.",
                probability: 25,
                returnRange: "+90%"
            },
            {
                name: "Downside Case (Hardware Trap)",
                assumptions: "Price wars in China persist; FSD remains 'supervised' indefinitely; Gigafactory Mexico delayed again.",
                probability: 30,
                returnRange: "-55%"
            }
        ],
        validityScore: {
            competitivePosition: 6,
            competitivePositionReasoning: "Tesla is the only Western OEM with the verticality and compute-base to compete with the 'China Speed'. Hardware lead is narrowing rapidly.",
            structuralMoat: 7,
            structuralMoatReasoning: "The transition from 'Metal Bending' to 'Compute & Robotics' is where the moat is being rebuilt. Data lead is wide.",
            earningsVisibility: 4,
            earningsVisibilityReasoning: "Inherently low due to price-matching strategies and the 'All-In' bet on FSD software revenue which has yet to fully scale.",
            balanceSheetResilience: 9,
            balanceSheetResilienceReasoning: "Fortress balance sheet with $30B+ cash; zero debt-driven insolvency risk even in a severe recession.",
            narrativeFragility: 9,
            narrativeFragilityReasoning: "Maximum. The stock trades on 'Tomorrow's AI' rather than 'Today's Cash Flow'. Any narrative break is a 50%+ drawdown risk.",
            weightedAverage: 7.0
        },
        inversionCheck: {
            scenario: "The Hardware Debt Spiral. Tesla's FSD data lead proves insufficient to overcome the edge-case 'long tail' without LIDAR, relegating the brand to a niche luxury EV maker in a commoditized market.",
            trigger: "A major US municipality or the NHTSA issues a permanent 'Ban on Supervised FSD' in urban zones, killing the Robotaxi terminal value.",
            watchItem: "FSD take-rate dropping below 10% on next-gen 'Unboxed' vehicles, signaling that consumers no longer value the software premium.",
            hiddenRisk: "Vertical Integration. The strength of owning the whole stack becomes a 'CapEx Anchor' when a more efficient, multi-tenant AI-OS competitor (e.g., Waymo/OpenAI) wins the interface layer."
        },
        disconfirmingEvidence: [
            "FSD take-rates in the US dropping below 15% after the 30-day trial period.",
            "Chinese competitors (Xiaomi/BYD) launching L3-capable ADAS systems globally before Tesla.",
            "Average Selling Price (ASP) continuing to drop as volume targets are prioritized over margins.",
            "Quarterly capital expenditure dropping, suggesting a pivot away from the Optimus/Dojo roadmap."
        ],
        mispricingScore: {
            score: 74,
            label: "Narrative-Stretched",
            buckets: [
                { name: "Growth Assumptions", marketAssumption: "2M+ units by 2026", assessment: "Market is saturated for Highland/Juniper", score: 4 },
                { name: "Margin Assumptions", marketAssumption: "Return to 20% Operating Margin", assessment: "Price wars make this a 2027+ story", score: 4 },
                { name: "Competitive Assumptions", marketAssumption: "Legacy OEMs are irrelevant", assessment: "Chinese tech-players are the true threat", score: 4 },
                { name: "Execution & Timeline Assumptions", marketAssumption: "Model 2 in 2026", assessment: "Tesla historically misses ramp targets by 12 months", score: 3 },
                { name: "Exogenous Risks", marketAssumption: "Political volatility is noise", assessment: "Regulatory risk is building in EU/China", score: 2 }
            ],
            factorsToReduceScore: ["Energy business triple-digit growth", "Dojo cluster performance gains"],
            factorsToIncreaseScore: ["Key person risk (Musk)", "HBM4/GPU allocation constraints for Dojo"]
        },
        sources: [
            { title: "Tesla Q4 2025: Bridging the Two Growth Waves", uri: "https://ir.tesla.com" },
            { title: "Morgan Stanley: The Adam-to-Optimus Evolution", uri: "https://morganstanley.com/research" },
            { title: "ARK Invest: 2026 Price Target Models on Robotaxi", uri: "https://ark-invest.com" },
            { title: "Reuters: The Unboxed Process Bottleneck Analysis", uri: "https://reuters.com" },
            { title: "Goldman Sachs: Industrial Robotics Total Addressable Market", uri: "https://goldmansachs.com" }
        ]
    },
    AAPL: {
        ticker: "AAPL",
        companyName: "Apple Inc.",
        currentPrice: "$258.21",
        date: "January 15, 2026",
        lastUpdated: "January 15, 2026",
        consensus: "The market views Apple as the ultimate 'AI Consumer Gateway'. Consensus assumes 'Apple Intelligence' (GenAI) triggers a 3-year iPhone super-cycle and that Services growth remains decoupled from hardware cycles, reaching 32% of total revenue by Q4 2026.",
        mispricedVariables: [
            {
                name: "Private Cloud Compute (PCC) Monetization",
                bullCase: "Apple successfully launches 'Apple Intelligence Pro' ($9.99/mo), proving that consumers will pay for private, on-device AI, adding $10B to Services by late 2027.",
                bearCase: "AI features become commoditized table-stakes; consumers expect them for free, forcing Apple to absorb massive cloud-server inference costs without revenue offset.",
                probability: "High",
                pricingError: "Fair",
                rank: 1
            },
            {
                name: "Replacement Cycle Acceleration (24mo vs 42mo)",
                bullCase: "Local LLM requirements (8GB/12GB RAM) make 80% of the active iPhone base obsolete, forcing the most aggressive upgrade cycle since iPhone 6.",
                bearCase: "Software optimization allows 'Apple Intelligence' to run acceptably on older models; upgrade cycles remain at record lows as consumers delay purchases.",
                probability: "Medium",
                pricingError: "Underpriced",
                rank: 2
            },
            {
                name: "EU/China Regulatory Fragmentation",
                bullCase: "Apple successfully negotiates 'Service Compliance' with the DMA, preserving 20%+ App Store margins through a 'Core Tech Fee' model.",
                bearCase: "Forced unbundling of the App Store and iCloud across the EU and China leads to a 500bps contraction in total Services gross margin as ecosystem 'tax' is bypassed.",
                probability: "High",
                pricingError: "Overpriced",
                rank: 3
            },
            {
                name: "Vision Pro / Spatial Compute Traction",
                bullCase: "The 2026 'Vision' (Cheaper model) reaches unit scale of 2M+, proving spatial compute is a viable replacement for the iPad/Mac workstation.",
                bearCase: "Form factor and lack of 'killer app' keep the Vision line a niche hobby, leading to a multi-billion dollar write-down of R&D spend.",
                probability: "Low",
                pricingError: "Underpriced",
                rank: 4
            }
        ],
        failureModes: [
            {
                trigger: "Nationalist Consumer Pivot (China)",
                impact: "Huawei and Xiaomi AI-embedded hardware captures 15% of the iPhone 'Loyalist' base in China due to localized AI models and nationalist sentiment.",
                horizon: "6-12 Months",
                pricedIn: "Partially"
            },
            {
                trigger: "DOJ Search Default Loss",
                impact: "US Court forces Google to stop Paying Apple for Default Search status; $20B of pure-profit revenue vanishes overnight from the Services segment.",
                horizon: "12-18 Months",
                pricedIn: "No"
            },
            {
                trigger: "Siri AI Hallucination Crisis",
                impact: "A major privacy leak or systemic failure in 'Private Cloud Compute' breaks the 'Trust' moat, leading to a mass exodus to specialized privacy-first hardware.",
                horizon: "Immediate",
                pricedIn: "No"
            }
        ],
        scenarios: [
            {
                name: "Base Case",
                assumptions: "iPhone units grow 5%; Services grows 12%; Apple Intelligence adoption follows slow rollout; Stock buybacks continue at $100B/year.",
                probability: 60,
                returnRange: "+8% / -5%"
            },
            {
                name: "Upside Case (The AI Hub)",
                assumptions: "iPhone super-cycle exceeds expects; 'Apple Intel Pro' takes off; Apple becomes the primary distributor for all third-party AI agents.",
                probability: 15,
                returnRange: "+30%"
            },
            {
                name: "Downside Case (Regulatory End-Game)",
                assumptions: "App Store margins are halved globally; China market share drops to 12%; Search revenue is lost to antitrust actions.",
                probability: 25,
                returnRange: "-25%"
            }
        ],
        validityScore: {
            competitivePosition: 9,
            competitivePositionReasoning: "Ecosystem lock-in remains the most powerful force in consumer tech. The cost of switching (Hardware + Software + Data) is prohibitively high.",
            structuralMoat: 8,
            structuralMoatReasoning: "Vertical integration of Silicon (A-Series/M-Series), OS, and the Privacy narrative remains strong, though hardware differentiation is peaking.",
            earningsVisibility: 9,
            earningsVisibilityReasoning: "Services revenue is essentially a high-quality annuity. Hardware cycles provide the upside, while Services provides the floor.",
            balanceSheetResilience: 9,
            balanceSheetResilienceReasoning: "FORTRESS. Net cash neutral goal with $100B+ annual FCF. Unmatched buyback capacity provides a permanent bid.",
            narrativeFragility: 3,
            narrativeFragilityReasoning: "Low. Apple is rarely valued on wild speculation, but on high-conviction cash flow outcomes.",
            weightedAverage: 7.8
        },
        inversionCheck: {
            scenario: "Interface Disintermediation. Apple's hardware moat is bypassed by an 'Ambient AI' layer (voice/vision) that renders the iPhone a 'dumb screen' controlled by a third-party intelligence.",
            trigger: "A third-party AI OS (e.g., Meta or OpenAI) achieves 50% adoption in wearable interfaces, relegating iOS to a legacy utility.",
            watchItem: "Services Revenue growth slowing to <5% YoY, indicating that the 'Walled Garden' is no longer capturing new user value.",
            hiddenRisk: "Privacy Centrality. Apple's privacy-first stance, currently a marketing win, becomes a 'Data Poverty' trap, preventing their AI from competing with less-constrained models."
        },
        disconfirmingEvidence: [
            "Quarterly Services growth decelerating below 10% for two consecutive quarters.",
            "iPhone replacement cycles extending beyond 48 months in affluent markets.",
            "Evidence of major developers (e.g., Epic/Netflix) successfully bypassing Apple's 'Core Tech Fee' at scale.",
            "iPhone channel inventory rising above 6 weeks during the holiday quarter."
        ],
        mispricingScore: {
            score: 25,
            label: "Fundamentally Anchored",
            buckets: [
                { name: "Growth Assumptions", marketAssumption: "GDP+ Revenue Growth", assessment: "Very realistic given services tailwind", score: 1 },
                { name: "Margin Assumptions", marketAssumption: "45% Gross Margins", assessment: "Hardware cost offsets are holding; Services mix is accretive", score: 1 },
                { name: "Competitive Assumptions", marketAssumption: "Ecosystem is sticky", assessment: "Churn rates are at all-time lows", score: 1 },
                { name: "Execution & Timeline Assumptions", marketAssumption: "Annual incrementalism", assessment: "Apple's core competency is the 'slow and steady' rollout", score: 1 },
                { name: "Exogenous Risks", marketAssumption: "Trade war manageable", assessment: "Supply chain diversification (India/Vietnam) is ahead of schedule", score: 3 }
            ],
            factorsToReduceScore: ["Permanent $100B buyback bid", "Fortress brand trust"],
            factorsToIncreaseScore: ["Regulatory breakup (Services)", "Taiwan semiconductor supply chain concentration"]
        },
        sources: [
            { title: "Apple Q1 2026: The Intelligence Era Strategic Review", uri: "https://apple.com/investor" },
            { title: "Wedbush: The AI Super-cycle and the 4-Trillion Valuation", uri: "https://wedbush.com" },
            { title: "Evercore ISI: Deconstructing the Apple Intelligence Pro Revenue Model", uri: "https://evercoreisi.com" },
            { title: "Counterpoint Research: Premium Smartphone Global Share Analysis", uri: "https://counterpointresearch.com" },
            { title: "DOJ vs Apple: Antitrust Filing Narrative Update", uri: "https://justice.gov" }
        ]
    }
};
