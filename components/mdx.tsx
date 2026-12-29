import defaultMdxComponents from 'fumadocs-ui/mdx';
import { VideoEmbed } from '@/components/lesson/VideoEmbed';
import { InterviewQA } from '@/components/lesson/InterviewQA';
import { Mermaid } from '@/components/lesson/Mermaid';
import { OpenInColab } from '@/components/lesson/OpenInColab';
import { BroadcastExplorer } from '@/components/lesson/BroadcastExplorer';
import { JoinExplorer } from '@/components/lesson/JoinExplorer';
import { GradientStepper } from '@/components/lesson/GradientStepper';
import { WindowExplorer } from '@/components/lesson/WindowExplorer';
import { VectorExplorer } from '@/components/lesson/VectorExplorer';
import { MatrixExplorer } from '@/components/lesson/MatrixExplorer';
import { EigenExplorer } from '@/components/lesson/EigenExplorer';
import { LowRankExplorer } from '@/components/lesson/LowRankExplorer';
import { SlopeExplorer } from '@/components/lesson/SlopeExplorer';
import { BayesGrid } from '@/components/lesson/BayesGrid';
import { CoinEstimator } from '@/components/lesson/CoinEstimator';
import { SampleSizeExplorer } from '@/components/lesson/SampleSizeExplorer';
import { PeekingSimulator } from '@/components/lesson/PeekingSimulator';
import { EntropyExplorer } from '@/components/lesson/EntropyExplorer';
import { OptimizerRace } from '@/components/lesson/OptimizerRace';
import { SplitExplorer } from '@/components/lesson/SplitExplorer';
import { OverfitExplorer } from '@/components/lesson/OverfitExplorer';
import { ThresholdExplorer } from '@/components/lesson/ThresholdExplorer';
import { RankingCalculator } from '@/components/lesson/RankingCalculator';
import { LeastSquaresExplorer } from '@/components/lesson/LeastSquaresExplorer';
import { LogisticExplorer } from '@/components/lesson/LogisticExplorer';
import { KNNExplorer } from '@/components/lesson/KNNExplorer';
import { TreeExplorer } from '@/components/lesson/TreeExplorer';
import { BoostingExplorer } from '@/components/lesson/BoostingExplorer';
import { ShapExplorer } from '@/components/lesson/ShapExplorer';
import { ModelChooser } from '@/components/lesson/ModelChooser';
import { ClusterExplorer } from '@/components/lesson/ClusterExplorer';
import { PCAExplorer } from '@/components/lesson/PCAExplorer';
import { IsolationExplorer } from '@/components/lesson/IsolationExplorer';
import { RecommenderExplorer } from '@/components/lesson/RecommenderExplorer';
import { BacktestExplorer } from '@/components/lesson/BacktestExplorer';
import { XorExplorer } from '@/components/lesson/XorExplorer';
import { BackpropStepper } from '@/components/lesson/BackpropStepper';
import { InitExplorer } from '@/components/lesson/InitExplorer';
import { ScheduleExplorer } from '@/components/lesson/ScheduleExplorer';
import { DepthExplorer } from '@/components/lesson/DepthExplorer';
import { NormAxes } from '@/components/lesson/NormAxes';
import { PrecisionExplorer } from '@/components/lesson/PrecisionExplorer';
import { LossDoctor } from '@/components/lesson/LossDoctor';
import { ConvExplorer } from '@/components/lesson/ConvExplorer';
import { RnnGradients } from '@/components/lesson/RnnGradients';
import { EmbeddingSearch } from '@/components/lesson/EmbeddingSearch';
import { ContrastiveExplorer } from '@/components/lesson/ContrastiveExplorer';
import { LatentExplorer } from '@/components/lesson/LatentExplorer';
import { BpeStepper } from '@/components/lesson/BpeStepper';
import { TokenCompare } from '@/components/lesson/TokenCompare';
import { WordVectors } from '@/components/lesson/WordVectors';
import { AttentionStepper } from '@/components/lesson/AttentionStepper';
import { AttentionHeads } from '@/components/lesson/AttentionHeads';
import { PositionExplorer } from '@/components/lesson/PositionExplorer';
import { TransformerCalculator } from '@/components/lesson/TransformerCalculator';
import { ModelFamilies } from '@/components/lesson/ModelFamilies';
import { FillBlank } from '@/components/lesson/FillBlank';
import { RerankExplorer } from '@/components/lesson/RerankExplorer';
import { DataPipeline } from '@/components/lesson/DataPipeline';
import { TokensPerParameter } from '@/components/lesson/TokensPerParameter';
import { MoeRouter } from '@/components/lesson/MoeRouter';
import { ImageTokens } from '@/components/lesson/ImageTokens';
import { ScoreGap } from '@/components/lesson/ScoreGap';
import { ChatLoss } from '@/components/lesson/ChatLoss';
import { DpoSteps } from '@/components/lesson/DpoSteps';
import { GrpoGroup } from '@/components/lesson/GrpoGroup';
import { ToolChooser } from '@/components/lesson/ToolChooser';
import { LoraCalculator } from '@/components/lesson/LoraCalculator';
import { SoftLabels } from '@/components/lesson/SoftLabels';
import { NextToken } from '@/components/lesson/NextToken';
import { CacheCalculator } from '@/components/lesson/CacheCalculator';
import { BatchGrid } from '@/components/lesson/BatchGrid';
import { QuantLab } from '@/components/lesson/QuantLab';
import { SpecReplay } from '@/components/lesson/SpecReplay';
import { StackPicker } from '@/components/lesson/StackPicker';
import { CostCalculator } from '@/components/lesson/CostCalculator';
import { PromptParts } from '@/components/lesson/PromptParts';
import { VoteReplay } from '@/components/lesson/VoteReplay';
import { ToolReplay } from '@/components/lesson/ToolReplay';
import { ContextWays } from '@/components/lesson/ContextWays';
import { ChunkExplorer } from '@/components/lesson/ChunkExplorer';
import { EmbeddingPicker } from '@/components/lesson/EmbeddingPicker';
import { FusionExplorer } from '@/components/lesson/FusionExplorer';
import { ContextOrSearch } from '@/components/lesson/ContextOrSearch';
import { CacheLimit } from '@/components/lesson/CacheLimit';
import { IndexSync } from '@/components/lesson/IndexSync';
import { CitationJudge } from '@/components/lesson/CitationJudge';
import { BetterOrLuck } from '@/components/lesson/BetterOrLuck';
import { FaultFinder } from '@/components/lesson/FaultFinder';
import { FeedbackBias } from '@/components/lesson/FeedbackBias';
import { HandoverDesk } from '@/components/lesson/HandoverDesk';
import { ThreeDesigns } from '@/components/lesson/ThreeDesigns';
import { VotingPanel } from '@/components/lesson/VotingPanel';
import { StopLoop } from '@/components/lesson/StopLoop';
import { LostAnswer } from '@/components/lesson/LostAnswer';
import { ContextBudget } from '@/components/lesson/ContextBudget';
import { SameModel } from '@/components/lesson/SameModel';
import { HelperCost } from '@/components/lesson/HelperCost';
import { TeamOrNot } from '@/components/lesson/TeamOrNot';
import { WhoTalks } from '@/components/lesson/WhoTalks';
import { PrintJob } from '@/components/lesson/PrintJob';
import { WhenItBreaks } from '@/components/lesson/WhenItBreaks';
import { WhatRunsAgain } from '@/components/lesson/WhatRunsAgain';
import { WhichCopy } from '@/components/lesson/WhichCopy';
import { WhichSkill } from '@/components/lesson/WhichSkill';
import { WhatIsRead } from '@/components/lesson/WhatIsRead';
import { WhoReadsIt } from '@/components/lesson/WhoReadsIt';
import { WhoDecides } from '@/components/lesson/WhoDecides';
import { WhoIsAhead } from '@/components/lesson/WhoIsAhead';
import { TryAgain } from '@/components/lesson/TryAgain';
import { CloseTheExits } from '@/components/lesson/CloseTheExits';
import { ReadTwenty } from '@/components/lesson/ReadTwenty';
import { FirstWrongStep } from '@/components/lesson/FirstWrongStep';
import { WhatIsSolved } from '@/components/lesson/WhatIsSolved';
import { BestOfMany } from '@/components/lesson/BestOfMany';
import { TrueRate } from '@/components/lesson/TrueRate';
import { GuessOrPass } from '@/components/lesson/GuessOrPass';
import { GuardBoard } from '@/components/lesson/GuardBoard';
import { HitOrMiss } from '@/components/lesson/HitOrMiss';
import { ThreeFairs } from '@/components/lesson/ThreeFairs';
import { RetrainCost } from '@/components/lesson/RetrainCost';
import { RunItAgain } from '@/components/lesson/RunItAgain';
import { CatchTheFile } from '@/components/lesson/CatchTheFile';
import { StepsAgain } from '@/components/lesson/StepsAgain';
import { WhoHoldsWhat } from '@/components/lesson/WhoHoldsWhat';
import { WhatWeKnew } from '@/components/lesson/WhatWeKnew';
import { BreakTheModel } from '@/components/lesson/BreakTheModel';
import { FillTheTray } from '@/components/lesson/FillTheTray';
import { SmallShare } from '@/components/lesson/SmallShare';
import { WhichAlarm } from '@/components/lesson/WhichAlarm';
import { OwnSuccess } from '@/components/lesson/OwnSuccess';
import { TamperLog } from '@/components/lesson/TamperLog';
import { ServingBill } from '@/components/lesson/ServingBill';
import { BuildAgain } from '@/components/lesson/BuildAgain';
import { FairGate } from '@/components/lesson/FairGate';
import { BusyCard } from '@/components/lesson/BusyCard';
import { RetryWave } from '@/components/lesson/RetryWave';
import { OneLineLess } from '@/components/lesson/OneLineLess';
import { SlowSlide } from '@/components/lesson/SlowSlide';
import { WhichClock } from '@/components/lesson/WhichClock';
import { LeverStack } from '@/components/lesson/LeverStack';
import { NewBase } from '@/components/lesson/NewBase';
import { MorningRush } from '@/components/lesson/MorningRush';
import { StopFirst } from '@/components/lesson/StopFirst';
import { WhatActAsks } from '@/components/lesson/WhatActAsks';
import { WhoStopsIt } from '@/components/lesson/WhoStopsIt';
import { FortyMinutes } from '@/components/lesson/FortyMinutes';
import { NapkinMath } from '@/components/lesson/NapkinMath';
import { WhichShips } from '@/components/lesson/WhichShips';
import { BrokenBikes } from '@/components/lesson/BrokenBikes';
import { EightWeeks } from '@/components/lesson/EightWeeks';
import { FunnelBuilder } from '@/components/lesson/FunnelBuilder';
import { VectorBill } from '@/components/lesson/VectorBill';
import { HowFresh } from '@/components/lesson/HowFresh';
import { WhichTest } from '@/components/lesson/WhichTest';
import { DogWalks } from '@/components/lesson/DogWalks';
import { TwoLines } from '@/components/lesson/TwoLines';
import { FenceFeed } from '@/components/lesson/FenceFeed';
import { PartsDesk } from '@/components/lesson/PartsDesk';
import { AdHouse } from '@/components/lesson/AdHouse';
import { SmokeAlarm } from '@/components/lesson/SmokeAlarm';
import { HouseRules } from '@/components/lesson/HouseRules';
import { NightShift } from '@/components/lesson/NightShift';
import { SamePerson } from '@/components/lesson/SamePerson';
import { WateringCan } from '@/components/lesson/WateringCan';
import { NarrowDoor } from '@/components/lesson/NarrowDoor';
import { InvoiceDesk } from '@/components/lesson/InvoiceDesk';
import { WorldKitchen } from '@/components/lesson/WorldKitchen';
import { GreedyNeighbour } from '@/components/lesson/GreedyNeighbour';
import { KeepWhich } from '@/components/lesson/KeepWhich';
import { OutOfNoise } from '@/components/lesson/OutOfNoise';
import { WhoLooks } from '@/components/lesson/WhoLooks';
import { BarSlide } from '@/components/lesson/BarSlide';
import { WhoListens } from '@/components/lesson/WhoListens';
import { NightPorter } from '@/components/lesson/NightPorter';
import { KillerTest } from '@/components/lesson/KillerTest';
import { TenMinutePaper } from '@/components/lesson/TenMinutePaper';
import { HonestResult } from '@/components/lesson/HonestResult';
import { StoryCutter } from '@/components/lesson/StoryCutter';
import { MockRoom } from '@/components/lesson/MockRoom';
import { BeltCup } from '@/components/lesson/BeltCup';
import { DriftOff } from '@/components/lesson/DriftOff';
import { TurnTimer } from '@/components/lesson/TurnTimer';
import { WordErrors } from '@/components/lesson/WordErrors';
import { WaitingRoom } from '@/components/lesson/WaitingRoom';
import { SpendGate } from '@/components/lesson/SpendGate';
import { RefundDesk } from '@/components/lesson/RefundDesk';
import { MondayCalls } from '@/components/lesson/MondayCalls';
import { WhoReadsAlong } from '@/components/lesson/WhoReadsAlong';
import { SwitchOrStay } from '@/components/lesson/SwitchOrStay';
import { RepairTheTest } from '@/components/lesson/RepairTheTest';
import { WhatTheModelReads } from '@/components/lesson/WhatTheModelReads';
import { NineSeconds } from '@/components/lesson/NineSeconds';
import { AskFirst } from '@/components/lesson/AskFirst';
import { CrashPoint } from '@/components/lesson/CrashPoint';
import { ClickTarget } from '@/components/lesson/ClickTarget';
import { CoachMemory } from '@/components/lesson/CoachMemory';
import { SecondLook } from '@/components/lesson/SecondLook';
import { TraceDetective } from '@/components/lesson/TraceDetective';
import { WhoSeesWhat } from '@/components/lesson/WhoSeesWhat';
import { ErasureTrace } from '@/components/lesson/ErasureTrace';
import { PageHeat } from '@/components/lesson/PageHeat';
import { AgentRun } from '@/components/lesson/AgentRun';
import { GraphWalk } from '@/components/lesson/GraphWalk';
import { QueryLab } from '@/components/lesson/QueryLab';
import { LateInteraction } from '@/components/lesson/LateInteraction';
import { SourceChecker } from '@/components/lesson/SourceChecker';
import { VectorMap } from '@/components/lesson/VectorMap';
import { CachePlanner } from '@/components/lesson/CachePlanner';
import { ParseCompare } from '@/components/lesson/ParseCompare';
import { RagTrace } from '@/components/lesson/RagTrace';
import { NerScorer } from '@/components/lesson/NerScorer';
import type { MDXComponents } from 'mdx/types';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    VideoEmbed,
    InterviewQA,
    Mermaid,
    OpenInColab,
    BroadcastExplorer,
    JoinExplorer,
    GradientStepper,
    WindowExplorer,
    VectorExplorer,
    MatrixExplorer,
    EigenExplorer,
    LowRankExplorer,
    SlopeExplorer,
    BayesGrid,
    CoinEstimator,
    SampleSizeExplorer,
    PeekingSimulator,
    EntropyExplorer,
    OptimizerRace,
    SplitExplorer,
    OverfitExplorer,
    ThresholdExplorer,
    RankingCalculator,
    LeastSquaresExplorer,
    LogisticExplorer,
    KNNExplorer,
    TreeExplorer,
    BoostingExplorer,
    ShapExplorer,
    ModelChooser,
    ClusterExplorer,
    PCAExplorer,
    IsolationExplorer,
    RecommenderExplorer,
    BacktestExplorer,
    XorExplorer,
    BackpropStepper,
    InitExplorer,
    ScheduleExplorer,
    DepthExplorer,
    NormAxes,
    PrecisionExplorer,
    LossDoctor,
    ConvExplorer,
    RnnGradients,
    EmbeddingSearch,
    ContrastiveExplorer,
    LatentExplorer,
    BpeStepper,
    TokenCompare,
    WordVectors,
    AttentionStepper,
    AttentionHeads,
    PositionExplorer,
    TransformerCalculator,
    ModelFamilies,
    FillBlank,
    RerankExplorer,
    DataPipeline,
    TokensPerParameter,
    MoeRouter,
    ImageTokens,
    ScoreGap,
    ChatLoss,
    DpoSteps,
    GrpoGroup,
    ToolChooser,
    LoraCalculator,
    SoftLabels,
    NextToken,
    CacheCalculator,
    BatchGrid,
    QuantLab,
    SpecReplay,
    StackPicker,
    CostCalculator,
    PromptParts,
    VoteReplay,
    ToolReplay,
    ContextWays,
    ChunkExplorer,
    EmbeddingPicker,
    FusionExplorer,
    LateInteraction,
    QueryLab,
    GraphWalk,
    PageHeat,
    ContextOrSearch,
    CacheLimit,
    IndexSync,
    CitationJudge,
    BetterOrLuck,
    FaultFinder,
    FeedbackBias,
    HandoverDesk,
    ThreeDesigns,
    VotingPanel,
    StopLoop,
    LostAnswer,
    ContextBudget,
    SameModel,
    HelperCost,
    TeamOrNot,
    WhoTalks,
    PrintJob,
    WhenItBreaks,
    WhatRunsAgain,
    WhichCopy,
    WhichSkill,
    WhatIsRead,
    WhoReadsIt,
    WhoDecides,
    WhoIsAhead,
    TryAgain,
    CloseTheExits,
    ReadTwenty,
    FirstWrongStep,
    WhatIsSolved,
    BestOfMany,
    TrueRate,
    GuessOrPass,
    GuardBoard,
    HitOrMiss,
    ThreeFairs,
    RetrainCost,
    RunItAgain,
    CatchTheFile,
    StepsAgain,
    WhoHoldsWhat,
    WhatWeKnew,
    BreakTheModel,
    FillTheTray,
    SmallShare,
    WhichAlarm,
    OwnSuccess,
    TamperLog,
    ServingBill,
    BuildAgain,
    FairGate,
    BusyCard,
    RetryWave,
    OneLineLess,
    SlowSlide,
    WhichClock,
    LeverStack,
    NewBase,
    MorningRush,
    StopFirst,
    WhatActAsks,
    WhoStopsIt,
    FortyMinutes,
    NapkinMath,
    WhichShips,
    BrokenBikes,
    EightWeeks,
    FunnelBuilder,
    VectorBill,
    HowFresh,
    WhichTest,
    DogWalks,
    TwoLines,
    FenceFeed,
    PartsDesk,
    AdHouse,
    SmokeAlarm,
    HouseRules,
    NightShift,
    SamePerson,
    WateringCan,
    WhoReadsAlong,
    NarrowDoor,
    InvoiceDesk,
    WorldKitchen,
    GreedyNeighbour,
    KeepWhich,
    OutOfNoise,
    WhoLooks,
    BarSlide,
    WhoListens,
    NightPorter,
    KillerTest,
    TenMinutePaper,
    HonestResult,
    StoryCutter,
    MockRoom,
    BeltCup,
    DriftOff,
    TurnTimer,
    WordErrors,
    WaitingRoom,
    SpendGate,
    RefundDesk,
    MondayCalls,
    SwitchOrStay,
    RepairTheTest,
    WhatTheModelReads,
    NineSeconds,
    AskFirst,
    CrashPoint,
    ClickTarget,
    CoachMemory,
    SecondLook,
    TraceDetective,
    WhoSeesWhat,
    ErasureTrace,
    AgentRun,
    SourceChecker,
    VectorMap,
    CachePlanner,
    ParseCompare,
    RagTrace,
    NerScorer,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
