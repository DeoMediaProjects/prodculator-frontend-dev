import { Fragment, useState, useEffect, useRef, useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, IconButton, TextField, MenuItem, FormControl, InputLabel, Select,
  OutlinedInput, Chip, Checkbox, ListItemText, FormHelperText, FormControlLabel, Link,
  CircularProgress, useMediaQuery, useTheme, Drawer, Tooltip, Alert, Collapse,
  Autocomplete,
} from '@mui/material';
import {
  ArrowBack, CloudUpload, CheckCircle, LightModeOutlined, DarkModeOutlined,
  Menu as MenuIcon, Check,
} from '@mui/icons-material';
import { useScript, ReportTimeoutError, type ScriptMetadata } from '@/app/contexts/ScriptContext';
import type { TerritoryScenarioInput } from '@/app/contexts/report.types';
import { databaseService } from '@/services/database.service';
import { useToast } from '@/app/hooks/useToast';
import { useTerritories } from '@/app/hooks/useTerritories';
import { useScenarioQuestions } from '@/app/hooks/useScenarioQuestions';
import { usePlanGate } from '@/app/hooks/usePlanGate';
import { useThemeMode, tokens } from '@/app/theme/AppTheme';
import { Sidebar, SIDEBAR_W, SIDEBAR_COLLAPSED_W, useSidebarCollapsed } from './Sidebar';
import { NotificationBell } from './NotificationBell';
import { SegmentedToggle } from './SegmentedToggle';
import { WizardTour } from './WizardTour';
import { usePrefersReducedMotion } from './tourStyles';
import { deriveSchedule, type ScheduleDriver } from './scheduleDerivation';
import { regionOptionsFor, mustFilmInOptionsFor, containerCountriesIn } from './locationOptions';
import { LANGUAGE_OPTIONS, COMMON_LANGUAGE_LABELS, MAX_LANGUAGES } from './languages';

// Continent grouping for the territory picker. Carried over unchanged from the
// intake form this wizard replaced, so the payload the engine receives is the
// one it already understands — the grouping is presentational, but the country
// labels it keys on are what the analysis resolves jurisdictions from.
const CONTINENT_ORDER = ['Europe', 'North America', 'Africa', 'Asia', 'Oceania', 'South America', 'Other'] as const;
const CONTINENT_BY_COUNTRY: Record<string, string> = {
  'United Kingdom': 'Europe', 'Ireland': 'Europe', 'France': 'Europe', 'Germany': 'Europe',
  'Spain': 'Europe', 'Italy': 'Europe', 'Malta': 'Europe', 'Czech Republic': 'Europe',
  'Hungary': 'Europe', 'Belgium': 'Europe', 'Netherlands': 'Europe', 'Portugal': 'Europe',
  'Romania': 'Europe', 'Serbia': 'Europe', 'Iceland': 'Europe',
  'United States': 'North America', 'Canada': 'North America', 'Mexico': 'North America',
  'South Africa': 'Africa', 'Morocco': 'Africa', 'Nigeria': 'Africa',
  'India': 'Asia', 'Japan': 'Asia', 'South Korea': 'Asia', 'Singapore': 'Asia',
  'Australia': 'Oceania', 'New Zealand': 'Oceania',
  'Brazil': 'South America',
};
const CURRENCY_BY_COUNTRY: Record<string, string> = {
  'United Kingdom': 'GBP',
  'Ireland': 'EUR', 'France': 'EUR', 'Germany': 'EUR', 'Spain': 'EUR', 'Italy': 'EUR',
  'Malta': 'EUR', 'Belgium': 'EUR', 'Netherlands': 'EUR', 'Portugal': 'EUR',
  'United States': 'USD', 'Canada': 'CAD', 'Australia': 'AUD', 'New Zealand': 'NZD',
  'Nigeria': 'NGN', 'South Africa': 'ZAR', 'Hungary': 'HUF', 'Czech Republic': 'CZK',
  'Morocco': 'MAD', 'Romania': 'RON', 'Serbia': 'RSD', 'Iceland': 'ISK',
  'Japan': 'JPY', 'South Korea': 'KRW', 'Singapore': 'SGD',
  'India': 'INR', 'Mexico': 'MXN', 'Brazil': 'BRL',
};

const GENRE_OPTIONS = ['Drama', 'Thriller', 'Sci Fi', 'Horror', 'Comedy', 'Romance', 'Action', 'Adventure', 'Fantasy', 'Mystery', 'Documentary', 'Biopic', 'Period', 'History', 'Western', 'Animation', 'Musical', 'Music', 'Crime', 'War', 'Sports', 'Family', 'Superhero', 'Coming-of-Age', 'Psychological', 'Disaster', 'Spy', 'Noir'];
const FORMAT_OPTIONS = ['Feature Film', 'TV Series', 'TV Pilot', 'Limited Series', 'Short', 'Documentary', 'Animated Feature'];

/** Formats whose real-world incentive eligibility differs materially from a
 *  feature's, used ONLY as the fallback when the backend does not return
 *  per-programme eligibility.
 *
 *  The warning is normally driven by the programme records (see
 *  `formatNeedsCheck` below), so it names the actual programmes in question and
 *  retires itself once they are verified. This list exists so an older backend,
 *  or a failed territories request, degrades to the previous blanket protection
 *  rather than to silence. Short-form work is frequently excluded from
 *  production tax credits and served instead by separate grant schemes, so
 *  modelling a feature-scale rebate against a short overstates what the
 *  production can claim. */
const FORMATS_WITH_DIVERGENT_ELIGIBILITY = ['short', 'short film'];

/** Co-production openness, read off the production structure already chosen.
 *
 *  The two vocabularies line up exactly, which is the tell that they were always
 *  one question: a producer whose territories are partners in a single structure
 *  has said yes, and one comparing alternatives has said no. The backend derives
 *  it identically when a client sends neither. */
const CO_PRODUCTION_INTEREST_BY_MODE: Record<StructureMode, 'yes' | 'no' | 'undecided'> = {
  coproduction: 'yes',
  comparison: 'no',
  undecided: 'undecided',
};

function formatDivergesFromFeature(format: string): boolean {
  return FORMATS_WITH_DIVERGENT_ELIGIBILITY.includes(format.trim().toLowerCase());
}
const CAMERA_OPTIONS = ['ARRI Alexa 35', 'RED VRAPTOR', 'Sony VENICE 2', 'Film 35mm', 'Blackmagic Cinema', 'Canon C70', 'Sony FX9', 'Panavision', 'IMAX', 'DJI Drone', 'GoPro', 'iPhone', 'Sony Alpha', 'Sony A7S III', 'Canon EOS R5', 'Phantom High Speed', 'Kinefinity Terra', 'Other'];
const CURRENCY_OPTIONS = [
  { value: 'GBP', label: '£ GBP' }, { value: 'USD', label: '$ USD' }, { value: 'EUR', label: '€ EUR' },
  { value: 'ZAR', label: 'R ZAR' }, { value: 'CAD', label: '$ CAD' }, { value: 'AUD', label: '$ AUD' },
  { value: 'NGN', label: '₦ NGN' }, { value: 'HUF', label: 'Ft HUF' }, { value: 'CZK', label: 'Kč CZK' },
  { value: 'MAD', label: 'MAD' }, { value: 'NZD', label: '$ NZD' }, { value: 'RON', label: 'lei RON' },
  { value: 'RSD', label: 'din RSD' }, { value: 'ISK', label: 'kr ISK' }, { value: 'JPY', label: '¥ JPY' },
  { value: 'KRW', label: '₩ KRW' }, { value: 'SGD', label: '$ SGD' }, { value: 'INR', label: '₹ INR' },
  { value: 'MXN', label: 'Mex$ MXN' }, { value: 'BRL', label: 'R$ BRL' }, { value: 'OTHER', label: 'Other' },
];
const PRIORITY_OPTIONS = [
  { value: 'incentive', label: 'Maximise incentive return' },
  { value: 'full', label: 'Full picture: financial, creative and quality', badge: 'DEFAULT' },
  { value: 'location', label: 'Location and creative fit first' },
];
const AUDIENCE_OPTIONS = [
  { v: 'kids_family', l: 'Kids & Family' },
  { v: 'under_25', l: 'Under 25' },
  { v: 'adults_25_plus', l: 'Adults 25+' },
];

/** How the selected territories relate to one another.
 *
 *  Not presentation. It changes what a spend figure means: in comparison mode it
 *  is one alternative and the spends are never summed, in co-production mode it is
 *  an allocation inside one production and they reconcile to the budget. The
 *  report also must not rank co-production partners against each other, because
 *  they are complementary rather than competing. */
const STRUCTURE_MODES = [
  {
    value: 'comparison',
    label: 'Compare territories',
    hint: 'UK or Germany or Malta. Each spend is a separate scenario.',
  },
  {
    value: 'coproduction',
    label: 'Build a co-production',
    hint: 'France and Germany and Ireland. One production split across partners.',
  },
  {
    value: 'undecided',
    label: 'Not sure yet',
    hint: 'Keeps comparison logic and shows co-production opportunities separately.',
  },
] as const;
type StructureMode = (typeof STRUCTURE_MODES)[number]['value'];

const CO_PRODUCTION_ROUTES = [
  'Undecided / candidate',
  'Revised Council of Europe Convention',
  'Bilateral treaty',
  'Other official treaty',
] as const;

const SUPRANATIONAL_INTEREST = [
  { value: 'show_opportunity', label: 'Show opportunity' },
  { value: 'not_considering', label: 'Not considering' },
  { value: 'application_planned', label: 'Application planned' },
] as const;

const PARTNER_STATUSES = [
  { value: 'candidate', label: 'Candidate' },
  { value: 'confirmed', label: 'Confirmed' },
] as const;

const STEPS = [
  { key: 'script', title: 'Script & Project', subtitle: 'Upload your script and name the project' },
  { key: 'budget', title: 'Budget & Territories', subtitle: 'Where and at what scale you plan to produce' },
  { key: 'details', title: 'Production Details', subtitle: 'Schedule, crew and creative context' },
  { key: 'review', title: 'Review & Generate', subtitle: 'Confirm details and generate your report' },
];

export function AnalysisWizard() {
  const navigate = useNavigate();
  const { mode, toggle } = useThemeMode();
  const t = tokens(mode);
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const { collapsed, toggle: toggleCollapsed } = useSidebarCollapsed();
  const reducedMotion = usePrefersReducedMotion();

  const { generateAnalysis } = useScript();
  const { showError } = useToast();
  const { isFree, isProducer } = usePlanGate();

  // Anonymous users are redirected to sign in at the route level (see
  // ProtectedRoute wrapping /upload and /analysis/new in App.tsx) — no
  // internal check needed here, and this avoids the flash-then-redirect
  // that a post-render effect would cause.

  const [step, setStep] = useState(0);

  // ----- Intake state -----
  // Field-for-field the shape the intake form this wizard replaced submitted.
  // Kept deliberately: the backend request schema was written against it, so a
  // renamed or dropped field here is a silently missing answer there rather
  // than a compile error.
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [title, setTitle] = useState('');
  const [genres, setGenres] = useState<string[]>([]);
  const [budgetAmount, setBudgetAmount] = useState<number | ''>('');
  const [budgetCurrency, setBudgetCurrency] = useState('');
  const [format, setFormat] = useState('');

  // include_all: the intake picker asks where a production is being
  // considered, which is not the same question as where a rebate can be
  // modelled. Territories without an active incentive are flagged, not hidden.
  // The format is passed through so each territory comes back with the best
  // eligibility verdict its programmes can offer it. That is what makes the
  // warning below specific and self-retiring instead of permanent.
  const { territories: allTerritories } = useTerritories(true, format || undefined);
  const [country, setCountry] = useState('');
  const [stateProvince, setStateProvince] = useState('');
  const [cameraEquipment, setCameraEquipment] = useState<string[]>([]);
  const [crewSize, setCrewSize] = useState('');
  const [principalCast, setPrincipalCast] = useState('');
  const [supportingCast, setSupportingCast] = useState('');
  const [filmingStart, setFilmingStart] = useState('');
  const [filmingDuration, setFilmingDuration] = useState('');
  const [completionDate, setCompletionDate] = useState('');
  const [mustFilmIn, setMustFilmIn] = useState('');
  const [targetAudience, setTargetAudience] = useState<string[]>([]);
  const [audienceSkewChoice, setAudienceSkewChoice] = useState('');
  const [representationGender, setRepresentationGender] = useState('');
  const [representationMinority, setRepresentationMinority] = useState<string[]>([]);
  // Held as the chosen labels rather than as a comma-separated string, because
  // the catalogue is now the only way in and splitting text back apart was the
  // step that let an unmatchable spelling through.
  const [primaryLanguages, setPrimaryLanguages] = useState<string[]>([]);
  const [territoriesConsidering, setTerritoriesConsidering] = useState<string[]>([]);
  const [structureMode, setStructureMode] = useState<StructureMode>('comparison');
  const isCoProduction = structureMode === 'coproduction';
  // Derived, not asked. The producer chose a production structure a step
  // earlier, and "are these territories partners in one structure" is the same
  // question as "are you open to official co-production". Asking it twice
  // invites the two answers to disagree, and nothing downstream could then say
  // which one the producer meant. The backend derives it the same way for any
  // client that sends neither.
  const coProductionInterest = CO_PRODUCTION_INTEREST_BY_MODE[structureMode];
  // Two different limits on purpose. The comparison limit bounds how many
  // alternatives a plan may explore. The co-production limit bounds partners in
  // one production, and a multilateral co-production needs at least three
  // co-producers, so reusing Explorer's three would permit only the bare legal
  // minimum and make a four-partner structure unmodellable.
  const maxTerritories = isCoProduction ? 6 : isFree ? 3 : !isProducer ? 5 : null;
  /** Per-territory scenario figures, keyed by territory label.
   *
   *  `spend` is deliberately a string so an empty field stays empty rather than
   *  becoming zero. Null means the producer has not told us; zero would mean they
   *  said there is none, and the engine treats those differently. */
  const [scenarios, setScenarios] = useState<Record<string, {
    spend: string;
    share: string;
    partnerStatus: string;
    inputs: Record<string, { amount: string; known: boolean }>;
  }>>({});
  const [unallocatedSpend, setUnallocatedSpend] = useState('');
  const [coProductionRoute, setCoProductionRoute] = useState('');
  const [supranationalInterest, setSupranationalInterest] = useState('');
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  const [productionPriority, setProductionPriority] = useState('full');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  // Confirmation that the producer understands incentive eligibility is not
  // verified for their format. Required to generate, and reset if they change
  // format, so a stale tick cannot carry over from a different selection.
  const [acceptedFormatEligibility, setAcceptedFormatEligibility] = useState(false);
  const [biConsent, setBiConsent] = useState(false);
  const [processing, setProcessing] = useState(false);
  const submittingRef = useRef(false);
  // Set when the user chooses to leave the wizard while a report is still
  // generating — suppresses the auto-navigate to the report when it finishes.
  const leftDuringProcessing = useRef(false);


  // Keep filming start, duration (weeks) and expected completion in sync:
  // completion = start + duration weeks. Whichever of duration/completion the
  // user leaves blank is auto-calculated from the other two. We only ever
  // overwrite a field that is empty or that we last auto-filled ourselves, so
  // a value the user typed is never clobbered.
  const autoCompletion = useRef('');
  const autoDuration = useRef('');
  // Which of the two linked fields the user last typed in. Duration and completion
  // each derive from the other, so without this the effect wrote back into the
  // field being edited: with a start and a completion date both present, deleting
  // the only digit in Filming Duration re-derived it on the same keystroke and the
  // digit reappeared. The rule is that the field being edited is an input, never an
  // output. The derivation itself lives in scheduleDerivation.ts so it can be
  // tested without mounting the wizard.
  const scheduleDriver = useRef<ScheduleDriver>(null);

  useEffect(() => {
    const next = deriveSchedule({
      filmingStart,
      filmingDuration,
      completionDate,
      driver: scheduleDriver.current,
      autoCompletion: autoCompletion.current,
      autoDuration: autoDuration.current,
    });
    if (next.completionDate !== undefined) setCompletionDate(next.completionDate);
    if (next.filmingDuration !== undefined) setFilmingDuration(next.filmingDuration);
    if (next.autoCompletion !== undefined) autoCompletion.current = next.autoCompletion;
    if (next.autoDuration !== undefined) autoDuration.current = next.autoDuration;
  }, [filmingStart, filmingDuration, completionDate]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-suggest currency from production country.
  const lastAutoCurrency = useRef('');
  useEffect(() => {
    if (!country) return;
    const suggested = CURRENCY_BY_COUNTRY[country];
    if (!suggested) return;
    if (budgetCurrency === '' || budgetCurrency === lastAutoCurrency.current) {
      setBudgetCurrency(suggested);
      lastAutoCurrency.current = suggested;
    }
  }, [country]); // eslint-disable-line react-hooks/exhaustive-deps

  // Only jurisdictions we hold an incentive record for. The list used to be three
  // hardcoded arrays that named every state a producer might shoot in, which
  // offered Texas, Florida and a catch-all "Other" as though each were a modelled
  // regime. Picking one produced a state the analysis had nothing to say about,
  // and in a state-level incentive country that is the whole answer.
  const stateProvinceOptions = useMemo(
    () => regionOptionsFor(allTerritories, country),
    [allTerritories, country],
  );
  // Driven by the data too, so a country that gains sub-territories reveals the
  // field without a code change, and one whose regions are all removed stops
  // showing an empty dropdown.
  const showStateProvince = stateProvinceOptions.length > 0;
  const countryOptions = useMemo(() => allTerritories.filter((x) => !x.isSubTerritory).map((x) => x.label).sort(), [allTerritories]);

  const territoryGroups = useMemo(() => {
    const countries = allTerritories.filter((x) => !x.isSubTerritory);
    const subs = allTerritories.filter((x) => x.isSubTerritory);
    const byContinent = new Map<string, { country: typeof countries[number]; regions: typeof subs }[]>();
    for (const c of countries) {
      const cont = CONTINENT_BY_COUNTRY[c.label] || 'Other';
      if (!byContinent.has(cont)) byContinent.set(cont, []);
      byContinent.get(cont)!.push({ country: c, regions: subs.filter((s) => s.parent === c.label) });
    }
    return CONTINENT_ORDER
      .filter((cont) => (byContinent.get(cont)?.length ?? 0) > 0)
      .map((cont) => ({ continent: cont as string, countries: byContinent.get(cont)!.sort((a, b) => a.country.label.localeCompare(b.country.label)) }));
  }, [allTerritories]);

  // A country with no incentive of its own is a grouping control: it must stay
  // selected for its regions to be visible, but it names no programme the
  // analysis can model. The United States is the case that matters — there is no
  // federal film incentive, only state ones. Counting it as a chosen territory
  // spent a slot on nothing and offered it as a filming commitment, and the
  // report answered by picking a state the producer never asked for.
  //
  // Derived from the registry alone, not from what is currently selected. It
  // used to also require a selected region, which is unreachable at the moment
  // it matters: selecting the country is what reveals the regions.
  const containerCountries = useMemo(
    () => containerCountriesIn(allTerritories),
    [allTerritories],
  );
  // What the producer has actually committed to, which is what the plan limit
  // and the Must Film In choice are both about.
  const countedTerritories = useMemo(
    () => territoriesConsidering.filter((x) => !containerCountries.has(x)),
    [territoriesConsidering, containerCountries],
  );

  // Which statutory figures to ask for comes from the programme records, not from
  // anything held here. A verified programme adding a required input must not need
  // a frontend release.
  const { sets: scenarioSets, loading: questionsLoading, error: questionsError } =
    useScenarioQuestions(countedTerritories, structureMode);

  const setScenarioField = (
    territory: string,
    field: 'spend' | 'share' | 'partnerStatus',
    value: string,
  ) => setScenarios((prev) => {
    const current = prev[territory]
      ?? { spend: '', share: '', partnerStatus: 'candidate', inputs: {} };
    return { ...prev, [territory]: { ...current, [field]: value } };
  });

  const setScenarioInput = (
    territory: string,
    inputKey: string,
    patch: { amount?: string; known?: boolean },
  ) => setScenarios((prev) => {
    const current = prev[territory]
      ?? { spend: '', share: '', partnerStatus: 'candidate', inputs: {} };
    const existing = current.inputs[inputKey] ?? { amount: '', known: true };
    return {
      ...prev,
      [territory]: {
        ...current,
        inputs: { ...current.inputs, [inputKey]: { ...existing, ...patch } },
      },
    };
  });

  /** Co-production allocations against the budget.
   *
   *  Only meaningful in co-production mode. In comparison mode the spends are
   *  competing alternatives, so summing them would produce a number that means
   *  nothing and an over-allocation warning that is simply wrong. */
  const reconciliation = useMemo(() => {
    if (!isCoProduction) return null;
    const total = countedTerritories.reduce(
      (sum, name) => sum + (Number(scenarios[name]?.spend) || 0), 0,
    );
    const unallocated = Number(unallocatedSpend) || 0;
    const budget = Number(budgetAmount) || 0;
    const allocated = total + unallocated;
    return {
      allocated,
      budget,
      // Signed on purpose. Under-allocation is normal while the producer is still
      // entering figures; over-allocation means the structure cannot be financed
      // as described, and the two need different wording.
      variance: allocated - budget,
      complete: budget > 0 && Math.abs(allocated - budget) < 1,
    };
  }, [isCoProduction, countedTerritories, scenarios, unallocatedSpend, budgetAmount]);

  // The production country belongs here even when it was never ticked as a
  // territory under consideration. Shooting where the company is based is the
  // most ordinary commitment a production makes, and the only way to declare it
  // was to spend a territory slot on it first. Naming it as Must Film In puts it
  // at the head of the analysis, so it reaches the report the same way any other
  // choice does. Left out when it is a grouping-only country such as the United
  // States, which names no incentive of its own.
  const mustFilmInOptions = useMemo(
    () => mustFilmInOptionsFor({
      countedTerritories,
      country,
      stateProvince,
      regionOptions: stateProvinceOptions,
      containerCountries,
    }),
    [
      countedTerritories, containerCountries, country, stateProvince,
      stateProvinceOptions,
    ],
  );

  // Changing the production country, or a registry change that drops a region,
  // would otherwise leave a state selected that the new country does not contain.
  // That reaches the report as a jurisdiction the production is not in.
  useEffect(() => {
    if (stateProvince && !stateProvinceOptions.includes(stateProvince)) {
      setStateProvince('');
    }
  }, [stateProvince, stateProvinceOptions]);

  const openToAll = territoriesConsidering.includes('Open to all');
  const atTerritoryLimit = maxTerritories !== null && countedTerritories.length >= maxTerritories;
  const toggleTerritory = (label: string) => {
    if (openToAll && label !== 'Open to all') return;
    if (label === 'Open to all') { setTerritoriesConsidering(openToAll ? [] : ['Open to all']); return; }
    if (territoriesConsidering.includes(label)) {
      setTerritoriesConsidering(territoriesConsidering.filter((x) => x !== label));
    } else if (!atTerritoryLimit) {
      setTerritoriesConsidering([...territoriesConsidering.filter((x) => x !== 'Open to all'), label]);
    }
  };

  const setFileValidated = (selected: File | undefined | null) => {
    if (!selected) return;
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (!validTypes.includes(selected.type)) { showError('Please upload a PDF, DOCX, or TXT file'); return; }
    if (selected.size > 10 * 1024 * 1024) { showError('File size must be under 10MB'); return; }
    setFile(selected);
    if (!title) setTitle(selected.name.replace(/\.[^/.]+$/, ''));
  };

  const contractFields = () => ({
    completionDate,
    mustFilmIn: mustFilmIn || undefined,
    coProductionInterest: (coProductionInterest || undefined) as 'yes' | 'no' | 'undecided' | undefined,
    targetAudience: targetAudience.length ? targetAudience : undefined,
    audienceSegments: audienceSkewChoice === 'lgbtq_audience' ? ['lgbtq_audience'] : undefined,
    audienceSkew: audienceSkewChoice && audienceSkewChoice !== 'lgbtq_audience' ? audienceSkewChoice : undefined,
    representationGender: representationGender || undefined,
    representationMinority: representationMinority.length ? representationMinority : undefined,
    primaryLanguages: primaryLanguages.length ? primaryLanguages : undefined,
  });

  // ----- Per-step validity (drives Continue/Generate enablement) -----
  // Production Details: every field required except the two optional
  // Representation fields at the bottom.
  const detailsValid =
    !!filmingStart && !!filmingDuration && !!completionDate &&
    cameraEquipment.length > 0 && !!crewSize && !!principalCast && !!supportingCast &&
    primaryLanguages.length > 0 && !!mustFilmIn &&
    targetAudience.length > 0 && !!audienceSkewChoice;
  // Which programmes this warning is actually about: the territories the
  // producer has chosen, or every territory while the choice is still open,
  // since the report will rank across all of them.
  // Deselecting a territory that was named as the committed one would otherwise
  // leave the wizard submitting a territory the analysis is not considering.
  useEffect(() => {
    if (
      mustFilmIn
      && mustFilmIn !== 'Undecided'
      && !mustFilmInOptions.some((o) => o.label === mustFilmIn)
    ) {
      setMustFilmIn('');
    }
  }, [mustFilmInOptions, mustFilmIn]);

  const relevantTerritories = useMemo(() => {
    const chosen = allTerritories.filter((x) => territoriesConsidering.includes(x.label));
    return chosen.length > 0 ? chosen : allTerritories.filter((x) => !x.isSubTerritory);
  }, [allTerritories, territoriesConsidering]);

  const unverifiedTerritories = useMemo(
    () => relevantTerritories.filter(
      (x) => x.formatEligibility?.status === 'unverified'
        || x.formatEligibility?.status === 'needs_confirmation',
    ),
    [relevantTerritories],
  );

  // Data-driven: raised only while at least one relevant programme cannot confirm
  // it accepts this format. Not keyed on the format alone, so it disappears by
  // itself as the programme records are verified rather than needing a code change.
  //
  // The fallback keeps the previous protection when no eligibility data came back
  // at all (older backend, or the request failed). Absent data is not a clean
  // bill of health, and silence is the one outcome this must never degrade to.
  //
  // Scoped to formats whose eligibility materially diverges from what these
  // programmes are written for. The data-driven part is retained inside that
  // scope, so the warning still disappears once the short-form eligibility
  // research is populated. Without the scope it fired on every format including
  // features, where "no one has recorded that this programme accepts features" is
  // true of every programme and tells the producer nothing.
  const eligibilityDataAvailable = relevantTerritories.some((x) => x.formatEligibility);
  const formatNeedsCheck = formatDivergesFromFeature(format)
    && (eligibilityDataAvailable ? unverifiedTerritories.length > 0 : true);

  const stepValid = [
    !!file && !!title && genres.length > 0 && !!format,
    !!country && !!budgetCurrency && !!budgetAmount && Number(budgetAmount) > 0,
    detailsValid,
    acceptedTerms && (!formatNeedsCheck || acceptedFormatEligibility),
  ];
  const missingForStep = (i: number): string[] => {
    if (i === 0) return [...(!file ? ['script file'] : []), ...(!title ? ['project title'] : []), ...(genres.length === 0 ? ['genre'] : []), ...(!format ? ['format'] : [])];
    if (i === 1) return [...(!country ? ['production country'] : []), ...(!budgetCurrency ? ['currency'] : []), ...(!budgetAmount || Number(budgetAmount) <= 0 ? ['budget amount'] : [])];
    if (i === 2) return [
      ...(!filmingStart ? ['filming start'] : []), ...(!filmingDuration ? ['filming duration'] : []), ...(!completionDate ? ['expected completion'] : []),
      ...(cameraEquipment.length === 0 ? ['camera equipment'] : []), ...(!crewSize ? ['crew size'] : []), ...(!principalCast ? ['principal cast'] : []), ...(!supportingCast ? ['supporting cast'] : []),
      ...(primaryLanguages.length === 0 ? ['primary language(s)'] : []), ...(!mustFilmIn ? ['must film in'] : []),
      ...(targetAudience.length === 0 ? ['target audience'] : []), ...(!audienceSkewChoice ? ['audience skew'] : []),
    ];
    return [
      ...(!acceptedTerms ? ['terms acceptance'] : []),
      ...(formatNeedsCheck && !acceptedFormatEligibility
        ? ['confirmation that incentive eligibility is unverified for this format']
        : []),
    ];
  };

  const handleContinue = () => {
    if (!stepValid[step]) {
      showError(`Please provide: ${missingForStep(step).join(', ')}`);
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0 });
  };
  const handleBack = () => {
    if (step === 0) { navigate('/dashboard'); return; }
    setStep((s) => Math.max(s - 1, 0));
  };

  const handleGenerate = async () => {
    if (submittingRef.current) return;
    for (let i = 0; i < STEPS.length; i++) {
      if (!stepValid[i]) { setStep(i); showError(`Please provide: ${missingForStep(i).join(', ')}`); return; }
    }
    submittingRef.current = true;
    setProcessing(true);
    try {
      const { canGenerate, reason } = await databaseService.canGenerateReport('');
      if (!canGenerate) {
        setProcessing(false);
        showError(reason || 'Please upgrade your plan to generate more reports.', {
          action: <Button size="small" sx={{ color: '#fff', fontWeight: 600 }} onClick={() => navigate('/pricing')}>View Plans</Button>,
          duration: 10000,
        });
        return;
      }
      // Built here rather than inline because co-production and comparison do
      // not send the same fields: participation share, partner status, the
      // unallocated figure and the treaty route are rejected by the backend in a
      // comparison, where a territory is an alternative rather than a partner.
      const scenarioPayload = (): Partial<ScriptMetadata> => {
        const scenarios_ = countedTerritories.map((name) => {
          const entered = scenarios[name];
          const spend = entered?.spend;
          const base: TerritoryScenarioInput = {
            territory: name,
            // Blank stays null. Zero would assert the producer told us there is
            // no spend here, which is a different fact with a different status.
            scenario_spend: spend ? Number(spend) : null,
            scenario_currency: budgetCurrency || undefined,
            scenario_spend_source: spend ? 'user_entered' : 'unknown',
            calculation_inputs: Object.entries(entered?.inputs ?? {})
              .filter(([, v]) => v.amount !== '')
              .map(([input_key, v]) => ({
                input_key,
                amount: Number(v.amount),
                currency: budgetCurrency || undefined,
                input_status: v.known ? 'known' : 'planning_assumption',
                input_source: 'user_entered',
              })),
          };
          if (!isCoProduction) return base;
          return {
            ...base,
            participation_percent: entered?.share ? Number(entered.share) : undefined,
            partner_status: (entered?.partnerStatus as 'candidate' | 'confirmed') || 'candidate',
          };
        });
        return {
          productionStructureMode: structureMode,
          territoryScenarios: scenarios_.length ? scenarios_ : undefined,
          unallocatedSpend: isCoProduction && unallocatedSpend
            ? Number(unallocatedSpend) : undefined,
          coProductionRoute: isCoProduction ? coProductionRoute || undefined : undefined,
          supranationalSupportInterest: isCoProduction
            ? (supranationalInterest as ScriptMetadata['supranationalSupportInterest'])
              || undefined
            : undefined,
        };
      };

      const metadata: ScriptMetadata = {
        title,
        genre: genres,
        budgetAmount: Number(budgetAmount),
        budgetCurrency,
        format,
        country,
        productionPriority,
        stateProvince: stateProvince || undefined,
        // The counted list, not the raw selection. A grouping country is in the
        // raw list because opening it is how its regions are reached, and
        // sending it asked the report to analyse a territory with no programme
        // to analyse — which is how "United States" came back ranked on an
        // incentive that does not exist.
        territoriesConsidering: countedTerritories.length ? countedTerritories : undefined,
        ...scenarioPayload(),
        filmingStart: filmingStart || undefined,
        filmingDuration: filmingDuration || undefined,
        cameraEquipment: cameraEquipment.length ? cameraEquipment : undefined,
        crewSize: crewSize ? Number(crewSize) : undefined,
        principalCast: principalCast ? Number(principalCast) : undefined,
        supportingCast: supportingCast ? Number(supportingCast) : undefined,
        ...contractFields(),
        biConsent,
        // Recorded with the request: the report states the caveat, so it should
        // also be provable that the producer was asked to confirm it.
        formatEligibilityAcknowledged: formatNeedsCheck ? acceptedFormatEligibility : undefined,
      };
      const generated = await generateAnalysis(file!, metadata);
      if (!generated.id) throw new Error('Report completed but did not return a report ID.');
      // If the user chose to keep browsing while this generated, don't yank
      // them onto the report — the "Report ready" notification will link them.
      if (!leftDuringProcessing.current) navigate(`/report/${generated.id}`);
    } catch (err: any) {
      if (leftDuringProcessing.current) return; // user already navigated away
      if (err instanceof ReportTimeoutError) {
        showError('Your report is taking longer than expected. It will appear in your reports shortly.');
        navigate('/dashboard');
      } else {
        const msg: string = err.message || 'Failed to generate report. Please try again.';
        const isLimit = /upgrade|limit reached|free report already used/i.test(msg);
        showError(msg, isLimit ? { action: <Button size="small" sx={{ color: '#fff', fontWeight: 600 }} onClick={() => navigate('/pricing')}>View Plans</Button>, duration: 10000 } : undefined);
      }
      setProcessing(false);
    } finally {
      submittingRef.current = false;
    }
  };

  // ----- Shared theming for form fields (works in both light/dark) -----
  const fieldSx = {
    '& .MuiOutlinedInput-root': { color: t.textPrimary, bgcolor: t.inputBg, borderRadius: '10px' },
    '& .MuiOutlinedInput-notchedOutline': { borderColor: t.border },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: t.gold },
    '& .Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: `${t.gold} !important` },
    '& .MuiInputLabel-root': { color: t.textSecondary },
    '& .MuiInputLabel-root.Mui-focused': { color: t.gold },
    '& .MuiSvgIcon-root': { color: t.textSecondary },
    '& input': { color: t.textPrimary },
  } as const;
  // Native <input type="date"> renders a browser calendar picker whose icon is
  // dark by default and therefore invisible on the dark input background, which
  // makes it look like there is no picker and forces manual typing.
  //
  // `color-scheme` alone fixes it. Chrome draws the indicator — and the popup —
  // to match the declared scheme, so under `dark` the icon is already light.
  //
  // It previously also inverted the indicator, belt and braces. The two cancel:
  // color-scheme makes the glyph white, invert(1) turns that white back to
  // black, and the result was an invisible icon in exactly the mode the fix was
  // written for. Rendered side by side, color-scheme alone and invert alone both
  // show the icon; the two together show nothing.
  const dateFieldSx = {
    ...fieldSx,
    '& input': { color: t.textPrimary, colorScheme: mode === 'dark' ? 'dark' : 'light' },
    '& input::-webkit-calendar-picker-indicator': {
      cursor: 'pointer',
      opacity: 1,
    },
  } as const;
  // disableScrollLock stops MUI from removing the body scrollbar when a menu
  // opens — that width change was shifting the sticky sidebar.
  const menuProps = { disableScrollLock: true, PaperProps: { sx: { maxHeight: 320, bgcolor: t.cardBg, color: t.textPrimary } } } as const;
  const card = { bgcolor: t.cardBg, border: `1px solid ${t.border}`, borderRadius: '16px' } as const;
  const goldChip = { bgcolor: t.gold, color: mode === 'dark' ? '#000' : '#fff' } as const;
  const cbSx = { color: t.textSecondary, '&.Mui-checked': { color: t.gold } } as const;
  const sectionLabel = (text: string) => (
    <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.12em', color: t.gold, mb: 1.5, textTransform: 'uppercase' }}>{text}</Typography>
  );

  const fmtBudget = budgetAmount === '' ? '—' : `${CURRENCY_OPTIONS.find((c) => c.value === budgetCurrency)?.label.split(' ')[0] || ''}${Number(budgetAmount).toLocaleString()} ${budgetCurrency}`;

  // ================= Step content =================
  const renderStep = (): ReactNode => {
    if (step === 0) return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {/* Upload */}
        <Box data-tour="wizard-upload" sx={{ ...card, p: 3 }}>
          {sectionLabel("Script")}
          <Box
            component="label"
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              setFileValidated(e.dataTransfer.files?.[0]);
            }}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.5,
              p: 5,
              borderRadius: "14px",
              cursor: "pointer",
              textAlign: "center",
              border: `2px dashed ${dragOver ? t.gold : file ? t.gold : t.border}`,
              bgcolor: dragOver ? t.goldDim : t.inputBg,
              transition: "all .15s",
            }}
          >
            <input
              hidden
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={(e) => setFileValidated(e.target.files?.[0])}
            />
            {file ? (
              <CheckCircle sx={{ fontSize: 42, color: t.gold }} />
            ) : (
              <CloudUpload sx={{ fontSize: 42, color: t.textSecondary }} />
            )}
            <Typography sx={{ color: t.textPrimary, fontWeight: 700 }}>
              {file ? file.name : "Drag & drop your script, or click to browse"}
            </Typography>
            <Typography sx={{ color: t.textSecondary, fontSize: 13 }}>
              {file
                ? `${(file.size / 1024 / 1024).toFixed(1)} MB · click to replace`
                : "PDF, DOCX or TXT · up to 10MB"}
            </Typography>
          </Box>
        </Box>

        {/* Project */}
        <Box
          sx={{
            ...card,
            p: 3,
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
          }}
        >
          {sectionLabel("Project")}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2.5,
            }}
          >
            <TextField
              fullWidth
              required
              label="Project Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              sx={fieldSx}
            />
            <FormControl fullWidth required sx={fieldSx}>
              <InputLabel>Format</InputLabel>
              <Select
                value={format}
                label="Format"
                onChange={(e) => {
                  setFormat(e.target.value);
                  setAcceptedFormatEligibility(false);
                }}
                MenuProps={menuProps}
              >
                {FORMAT_OPTIONS.map((f) => (
                  <MenuItem key={f} value={f}>
                    {f}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {/* Shown where the choice is made, not only at the end, so it informs
                the decision instead of arriving as a surprise on the last step. */}
            {formatNeedsCheck && (
              <Alert
                severity="warning"
                sx={{
                  // Spans both columns of the parent grid. As a plain child it
                  // occupied one cell and left the other empty, so a block of
                  // prose sat in a half-width column beside dead space.
                  gridColumn: '1 / -1',
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: 13, mb: 0.5 }}>
                  {eligibilityDataAvailable
                    ? `Eligibility for a ${format.toLowerCase()} is unverified in ${unverifiedTerritories.length === 1 ? '1 territory' : `${unverifiedTerritories.length} territories`}`
                    : `Eligibility for a ${format.toLowerCase()} varies by programme`}
                </Typography>

                <Typography sx={{ fontSize: 13, lineHeight: 1.6, mb: 1 }}>
                  Incentive eligibility is set by each programme, not by the
                  territory, and two programmes in the same country routinely
                  differ. Requirements commonly turn on format, running time,
                  production spend or distribution plans.
                </Typography>

                {/* Naming the territories is the difference between a caveat the
                    producer can act on and one they learn to scroll past. */}
                {eligibilityDataAvailable ? (
                  <Typography sx={{ fontSize: 13, lineHeight: 1.6, mb: 1 }}>
                    We have not established whether the programmes in{' '}
                    <Box component="span" sx={{ fontWeight: 700 }}>
                      {unverifiedTerritories.slice(0, 6).map((x) => x.label).join(', ')}
                      {unverifiedTerritories.length > 6
                        ? ` and ${unverifiedTerritories.length - 6} more`
                        : ''}
                    </Box>{' '}
                    accept this format. Their rebates appear in your report
                    labelled as unconfirmed, and may overstate what is available.
                    Programmes we have verified are marked as such.
                  </Typography>
                ) : (
                  <Typography sx={{ fontSize: 13, lineHeight: 1.6, mb: 1 }}>
                    We could not load per-programme eligibility for this request,
                    so treat every incentive estimate in your report as assuming
                    the programme accepts this format.
                  </Typography>
                )}

                <Typography sx={{ fontSize: 13, lineHeight: 1.6 }}>
                  Confirm eligibility with the programme administrator or film
                  commission before relying on any figure marked unconfirmed.
                </Typography>
              </Alert>
            )}
          </Box>
          <Box>
            <Typography sx={{ color: t.textSecondary, fontSize: 13.5, mb: 1 }}>
              Genre(s){" "}
              <Box component="span" sx={{ color: t.textFaint }}>
                · select all that apply
              </Box>
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {GENRE_OPTIONS.map((g) => {
                const on = genres.includes(g);
                return (
                  <Chip
                    key={g}
                    label={g}
                    onClick={() =>
                      setGenres(
                        on ? genres.filter((x) => x !== g) : [...genres, g],
                      )
                    }
                    sx={{
                      cursor: "pointer",
                      fontWeight: 600,
                      borderRadius: "9px",
                      bgcolor: on ? t.gold : "transparent",
                      color: on
                        ? mode === "dark"
                          ? "#000"
                          : "#fff"
                        : t.textSecondary,
                      border: `1px solid ${on ? t.gold : t.border}`,
                      "&:hover": {
                        borderColor: t.gold,
                        bgcolor: on ? t.gold : t.goldDim,
                      },
                    }}
                  />
                );
              })}
            </Box>
          </Box>
        </Box>
      </Box>
    );

    if (step === 1) return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* First, because it changes what every spend figure below it means. A
            figure entered against Germany is an alternative in comparison mode
            and an allocation inside one production in co-production mode, and the
            report treats them differently: alternatives are ranked against each
            other, partners never are. */}
        <Box sx={{ ...card, p: 3 }}>
          {sectionLabel('How these territories relate')}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {STRUCTURE_MODES.map((m) => {
              const on = structureMode === m.value;
              return (
                <Box
                  key={m.value} onClick={() => setStructureMode(m.value)}
                  sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.75, p: 2, borderRadius: '12px', cursor: 'pointer', bgcolor: on ? t.goldDim : t.inputBg, border: `${on ? 2 : 1}px solid ${on ? t.gold : t.border}`, transition: 'all .15s', '&:hover': { borderColor: t.gold } }}
                >
                  <Box sx={{ width: 20, height: 20, mt: 0.25, borderRadius: '50%', flexShrink: 0, border: on ? `6px solid ${t.gold}` : `2px solid ${t.textSecondary}` }} />
                  <Box>
                    <Typography sx={{ fontWeight: 600, color: t.textPrimary }}>{m.label}</Typography>
                    <Typography sx={{ fontSize: 12.5, color: t.textSecondary, mt: 0.25 }}>{m.hint}</Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        <Box sx={{ ...card, p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {sectionLabel('Budget')}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
            <FormControl fullWidth required sx={fieldSx}>
              <InputLabel>Production Country</InputLabel>
              <Select value={country} label="Production Country" onChange={(e) => setCountry(e.target.value)} MenuProps={menuProps}>
                {countryOptions.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </Select>
            </FormControl>
            {showStateProvince && (
              <FormControl fullWidth sx={fieldSx}>
                <InputLabel>State / Province</InputLabel>
                <Select value={stateProvince} label="State / Province" onChange={(e) => setStateProvince(e.target.value)} MenuProps={menuProps}>
                  {stateProvinceOptions.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            )}
            <FormControl fullWidth required sx={fieldSx}>
              <InputLabel>Currency</InputLabel>
              <Select value={budgetCurrency} label="Currency" onChange={(e) => setBudgetCurrency(e.target.value)} MenuProps={menuProps}>
                {CURRENCY_OPTIONS.map((c) => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField
              fullWidth required label="Budget Amount" placeholder="e.g. 3,000,000" sx={fieldSx}
              inputProps={{ inputMode: 'numeric' }}
              // Format grouping with a FIXED locale and strip ALL non-digits on
              // input. The previous code formatted with the browser locale but
              // only stripped commas, so in a locale that groups with '.' or a
              // space (e.g. de/fr) the separator inserted at 1,000 couldn't be
              // removed — corrupting the value and capping the budget at 1000.
              value={budgetAmount === '' ? '' : Number(budgetAmount).toLocaleString('en-US')}
              onChange={(e) => { const raw = e.target.value.replace(/\D/g, ''); if (raw === '') { setBudgetAmount(''); return; } const n = Number(raw); if (!isNaN(n)) setBudgetAmount(n); }}
            />
          </Box>
        </Box>

        <Box sx={{ ...card, p: 3 }}>
          {sectionLabel('Production priority')}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {PRIORITY_OPTIONS.map((p) => {
              const on = productionPriority === p.value;
              return (
                <Box
                  key={p.value} onClick={() => setProductionPriority(p.value)}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.75, p: 2, borderRadius: '12px', cursor: 'pointer', bgcolor: on ? t.goldDim : t.inputBg, border: `${on ? 2 : 1}px solid ${on ? t.gold : t.border}`, transition: 'all .15s', '&:hover': { borderColor: t.gold } }}
                >
                  <Box sx={{ width: 20, height: 20, borderRadius: '50%', flexShrink: 0, border: on ? `6px solid ${t.gold}` : `2px solid ${t.textSecondary}` }} />
                  <Typography sx={{ flex: 1, fontWeight: 600, color: t.textPrimary }}>{p.label}</Typography>
                  {p.badge && <Chip label={p.badge} size="small" sx={{ ...goldChip, fontWeight: 700, height: 20, fontSize: 11 }} />}
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* One card per selected territory. Same fields in both modes would be
            wrong: a comparison spend is what the production would spend there if
            it went there, a co-production spend is a committed share of one
            budget, and only the latter reconciles. */}
        {countedTerritories.length > 0 && (
          <Box sx={{ ...card, p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {sectionLabel(isCoProduction ? 'Partner allocations' : 'Expected spend per territory')}
            <Typography sx={{ color: t.textSecondary, fontSize: 13 }}>
              {isCoProduction
                ? 'Each partner holds a share of one budget, so these figures add up to the total.'
                : 'Each figure is a separate scenario. They are not added together.'}
              {' '}Leave a figure blank if you do not know it yet. Blank is treated as unknown
              rather than as nil, so nothing is estimated from a number you did not give us.
            </Typography>

            {questionsError && (
              <Alert severity="warning" sx={{ borderRadius: '10px' }}>
                Could not load the statutory questions for these territories ({questionsError}).
                You can still continue: the report will say a figure needs more detail rather
                than estimate one.
              </Alert>
            )}

            {countedTerritories.map((name) => {
              const scenario = scenarios[name];
              const set = scenarioSets[name]
                ?? Object.values(scenarioSets).find((x) => x.jurisdiction === name);
              const questions = set?.questions ?? [];
              const nonCalculating = set?.nonCalculating ?? [];
              // Only the figures a primary programme needs are counted. An
              // uplift a production may or may not claim — the UK's VFX credit
              // stacks onto AVEC rather than replacing it — is offered but not
              // counted against the producer, because "0/3 provided" when two
              // answers produce a rebate says the form is longer than it is.
              const requiredQuestions = questions.filter((q) => q.requiredForExact);
              const filled = (q: { inputKey: string }) =>
                (scenario?.inputs?.[q.inputKey]?.amount ?? '') !== '';
              const answered = requiredQuestions.filter(filled).length;
              // Completeness, for the prose and the open/closed default, is
              // about the required ones too.
              const outstanding = requiredQuestions.length - answered;
              // Open unless the producer closed it. These fields are the only
              // thing that lets a rebate be calculated at all, and behind a
              // collapsed section headed "Improve accuracy" they read as
              // optional polish — reports came back with every programme
              // saying "needs a cost breakdown" because nobody had opened one.
              //
              // Not `?? answered === 0`, which looks like the tidier rule and
              // would collapse the section under the producer the moment they
              // filled the first field.
              const open = openAccordions[name] ?? true;
              return (
                <Box key={name} sx={{ p: 2.25, borderRadius: '12px', bgcolor: t.inputBg, border: `1px solid ${t.border}` }}>
                  <Typography sx={{ fontWeight: 700, color: t.textPrimary, mb: 1.5 }}>{name}</Typography>

                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: isCoProduction ? '1fr 1fr 1fr' : '1fr' }, gap: 2 }}>
                    <TextField
                      fullWidth sx={fieldSx}
                      label={isCoProduction
                        ? `Spend allocated here${budgetCurrency ? ` (${budgetCurrency})` : ''}`
                        : `Expected spend here${budgetCurrency ? ` (${budgetCurrency})` : ''}`}
                      placeholder="Leave blank if unknown"
                      inputProps={{ inputMode: 'numeric' }}
                      value={scenario?.spend ? Number(scenario.spend).toLocaleString('en-US') : ''}
                      onChange={(e) => setScenarioField(name, 'spend', e.target.value.replace(/\D/g, ''))}
                    />
                    {isCoProduction && (
                      <>
                        <TextField
                          fullWidth sx={fieldSx} label="Participation share (%)"
                          inputProps={{ inputMode: 'decimal' }}
                          value={scenario?.share ?? ''}
                          onChange={(e) => setScenarioField(name, 'share', e.target.value.replace(/[^\d.]/g, ''))}
                          helperText="Treaty share, if it differs from the spend split."
                        />
                        <FormControl fullWidth sx={fieldSx}>
                          <InputLabel>Partner status</InputLabel>
                          <Select
                            label="Partner status" MenuProps={menuProps}
                            value={scenario?.partnerStatus ?? 'candidate'}
                            onChange={(e) => setScenarioField(name, 'partnerStatus', e.target.value)}
                          >
                            {PARTNER_STATUSES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                          </Select>
                        </FormControl>
                      </>
                    )}
                  </Box>

                  {/* Statutory questions. Which ones appear is programme data from
                      the server, never a table held here, so a verified programme
                      adding an input needs no release. The UK asks for two core
                      figures while British Columbia asks for one, and both are
                      rendered by the same loop. */}
                  {questions.length > 0 && (
                    <Box sx={{ mt: 1.75 }}>
                      <Box
                        onClick={() => setOpenAccordions((prev) => ({ ...prev, [name]: !open }))}
                        sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', py: 0.75 }}
                      >
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: t.gold }}>
                          {open ? '\u25be' : '\u25b8'} Figures {name} calculates its rebate from
                        </Typography>
                        <Chip
                          size="small"
                          label={`${answered}/${requiredQuestions.length} provided`}
                          sx={{ ...goldChip, height: 19, fontSize: 11, fontWeight: 700 }}
                        />
                      </Box>
                      {/* Outside the Collapse deliberately. The one sentence
                          saying these are not optional used to sit inside it,
                          so it was visible only to a producer who had already
                          opened the section, that is, only to someone who no
                          longer needed telling. */}
                      {outstanding > 0 && (
                        <Typography sx={{ fontSize: 12, color: t.textFaint, lineHeight: 1.6, maxWidth: '80ch', pb: 0.5 }}>
                          Without {answered === 0 ? 'these' : 'the rest of these'}, no rebate is
                          shown for {name} at all: the report states that an exact figure needs a
                          cost breakdown, and Financial Readiness records the incentive as
                          unassessed. Leave one blank only if you genuinely do not know
                          it: a blank is read as unknown, never as nil.
                        </Typography>
                      )}
                      <Collapse in={open}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, pt: 1 }}>
                          {questions.map((q) => {
                            const answer = scenario?.inputs?.[q.inputKey];
                            const known = answer?.known ?? true;
                            return (
                              <Box key={q.inputKey}>
                                <TextField
                                  fullWidth sx={fieldSx}
                                  // Said on the field, not only in the count.
                                  // An input only an uplift uses is worth
                                  // offering and must not read as a gap.
                                  label={q.requiredForExact ? q.label : `${q.label} (optional)`}
                                  inputProps={{ inputMode: 'numeric' }}
                                  value={answer?.amount ? Number(answer.amount).toLocaleString('en-US') : ''}
                                  onChange={(e) => setScenarioInput(name, q.inputKey, { amount: e.target.value.replace(/\D/g, '') })}
                                  helperText={
                                    q.requiredForExact
                                      ? q.helpText
                                      : [q.helpText, 'Only needed to model this uplift; the main credit does not require it.']
                                          .filter(Boolean).join(' ')
                                  }
                                />
                                {/* A confirmed figure and a planning assumption
                                    carry different weight downstream, so we record
                                    which one this is rather than inferring it. */}
                                <Box sx={{ display: 'flex', gap: 1, mt: 0.75, alignItems: 'center', flexWrap: 'wrap' }}>
                                  {[
                                    { value: true, label: 'I know this figure' },
                                    { value: false, label: 'Planning assumption' },
                                  ].map((o) => (
                                    <Chip
                                      key={String(o.value)} size="small" label={o.label}
                                      onClick={() => setScenarioInput(name, q.inputKey, { known: o.value })}
                                      sx={{
                                        cursor: 'pointer', fontWeight: 600, borderRadius: '8px', fontSize: 11.5,
                                        bgcolor: known === o.value ? t.gold : 'transparent',
                                        color: known === o.value ? (mode === 'dark' ? '#000' : '#fff') : t.textSecondary,
                                        border: `1px solid ${known === o.value ? t.gold : t.border}`,
                                      }}
                                    />
                                  ))}
                                  {q.usedBy.length > 1 && (
                                    <Typography sx={{ fontSize: 11, color: t.textFaint }}>
                                      Used by {q.usedBy.length} programmes here.
                                    </Typography>
                                  )}
                                </Box>
                              </Box>
                            );
                          })}
                        </Box>
                      </Collapse>
                    </Box>
                  )}

                  {questionsLoading && questions.length === 0 && (
                    <Typography sx={{ fontSize: 12, color: t.textFaint, mt: 1 }}>
                      Checking which figures this territory needs.
                    </Typography>
                  )}

                  {/* Named, not hidden. A competitive grant or an investor shelter
                      produces no automatic figure, and saying so here stops the
                      report from looking as though it forgot the territory. */}
                  {nonCalculating.map((n) => (
                    <Typography key={n.programmeId ?? n.name} sx={{ fontSize: 11.5, color: t.warning, mt: 1.25, lineHeight: 1.6 }}>
                      {n.name}: {n.reason}
                    </Typography>
                  ))}
                </Box>
              );
            })}
          </Box>
        )}

        {isCoProduction && (
          <Box sx={{ ...card, p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {sectionLabel('Co-production structure')}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
              <FormControl fullWidth sx={fieldSx}>
                <InputLabel>Treaty route</InputLabel>
                <Select value={coProductionRoute} label="Treaty route" MenuProps={menuProps} onChange={(e) => setCoProductionRoute(e.target.value)}>
                  {CO_PRODUCTION_ROUTES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </Select>
                <FormHelperText>
                  The Council of Europe route needs at least three co-producers.
                </FormHelperText>
              </FormControl>
              <FormControl fullWidth sx={fieldSx}>
                <InputLabel>Eurimages and similar support</InputLabel>
                <Select value={supranationalInterest} label="Eurimages and similar support" MenuProps={menuProps} onChange={(e) => setSupranationalInterest(e.target.value)}>
                  {SUPRANATIONAL_INTEREST.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                </Select>
                <FormHelperText>
                  Competitive funds, so no figure is ever assumed for them.
                </FormHelperText>
              </FormControl>
              <TextField
                fullWidth sx={fieldSx}
                label={`Spend not allocated to a partner${budgetCurrency ? ` (${budgetCurrency})` : ''}`}
                inputProps={{ inputMode: 'numeric' }}
                value={unallocatedSpend ? Number(unallocatedSpend).toLocaleString('en-US') : ''}
                onChange={(e) => setUnallocatedSpend(e.target.value.replace(/\D/g, ''))}
                helperText="Third-country shooting, post or overheads that earn nothing locally."
              />
            </Box>

            {/* Shown only in co-production mode. Summing comparison alternatives
                would produce a total that means nothing and an over-allocation
                warning that is simply wrong. */}
            {reconciliation && reconciliation.budget > 0 && (
              <Alert
                severity={reconciliation.complete ? 'success' : reconciliation.variance > 0 ? 'error' : 'info'}
                sx={{ borderRadius: '10px' }}
              >
                {reconciliation.complete
                  ? 'Allocations reconcile to the budget.'
                  : reconciliation.variance > 0
                    ? `Allocations exceed the budget by ${Math.abs(reconciliation.variance).toLocaleString('en-US')} ${budgetCurrency}. A structure cannot spend more than it is financed for.`
                    : `${Math.abs(reconciliation.variance).toLocaleString('en-US')} ${budgetCurrency} of the budget is not yet allocated to a partner or to unallocated spend.`}
              </Alert>
            )}
          </Box>
        )}

        <Box sx={{ ...card, p: 3 }}>
          {sectionLabel('Territories considering')}
          <Typography sx={{ color: t.textSecondary, fontSize: 13, mb: 2 }}>
            {maxTerritories === null
              ? `Select any territories you are considering (${countedTerritories.length} chosen).`
              : `Your plan lets you select up to ${maxTerritories} territories (${countedTerritories.length}/${maxTerritories} chosen).`}
          </Typography>
          {/* The legend names both marks. One sentence covering both read as if
              a suspended programme and no programme were the same thing. */}
          {allTerritories.some((x) => !x.isSubTerritory && x.incentiveStatus !== 'active') && (
            <Typography sx={{ color: t.textFaint, fontSize: 12, mb: 2, maxWidth: '86ch', lineHeight: 1.6 }}>
              An <Box component="span" sx={{ color: t.warning, fontWeight: 700 }}>amber outline</Box> means the
              territory has a tax incentive programme whose bankability cannot be confirmed today, so no rebate is
              modelled for it. A dashed outline means there is no incentive programme on record at all. Either way you
              can still select it for location, crew or currency reasons.
            </Typography>
          )}
          {territoryGroups.map((group) => (
            <Box key={group.continent} sx={{ mb: 2 }}>
              <Typography sx={{ color: t.textFaint, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', mb: 1 }}>{group.continent.toUpperCase()}</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {group.countries.map(({ country: c, regions }) => {
                  const on = territoriesConsidering.includes(c.label);
                  const disabled = !on && atTerritoryLimit;
                  // Three states, because "no programme at all" and "a
                  // programme we cannot vouch for" are different facts and a
                  // single dashed outline said the same thing about both.
                  // Nigeria has no programme. South Africa's is suspended and
                  // Brazil's is pending verification, so both hold a real
                  // incentive record whose bankability is unconfirmed. Every one
                  // of them stays selectable: their location, crew and currency
                  // advantages are real, and we simply never imply a bankable
                  // rebate we cannot stand behind.
                  const status = c.incentiveStatus
                    ?? (c.hasActiveIncentive === false ? 'none' : 'active');
                  const unconfirmed = status === 'unconfirmed';
                  const noIncentive = status === 'none';
                  // A grouping country reads as covered, because its regions are
                  // and the builder expands to them. But it is not a territory
                  // the producer can choose, so it needs its own explanation
                  // rather than the reassuring silence an active chip gets.
                  const container = containerCountries.has(c.label);
                  const flagged = unconfirmed || noIncentive || container;
                  const chip = (
                    <Chip
                      key={c.label}
                      label={regions.length > 0 ? `${c.label} ${on ? '▾' : '▸'}` : c.label}
                      onClick={() => !disabled && toggleTerritory(c.label)}
                      sx={{
                        cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1,
                        fontWeight: 600, borderRadius: '9px',
                        bgcolor: on ? t.gold : 'transparent',
                        color: on ? (mode === 'dark' ? '#000' : '#fff') : t.textSecondary,
                        // Dashed for no programme, solid amber for a programme
                        // whose bankability is unconfirmed: a different fact
                        // deserves a different mark, not the same one.
                        border: `1px ${noIncentive && !on ? 'dashed' : 'solid'} ${
                          on ? t.gold : unconfirmed ? t.warning : t.border
                        }`,
                        '&:hover': { borderColor: t.gold },
                      }}
                    />
                  );
                  return flagged ? (
                    <Tooltip
                      key={c.label}
                      title={container
                        ? `${c.label} has no incentive of its own — its ${regions.length} region${regions.length === 1 ? '' : 's'} each run their own. Opening it lists them; pick the one you mean. The country itself uses no territory slot and is not asked for a spend.`
                        : unconfirmed
                          ? 'Has a tax incentive programme, but its bankability cannot be confirmed today, so no rebate is modelled for it. Still selectable for location, crew and currency reasons.'
                          : 'No active incentive to model right now. Still selectable for location, crew and currency reasons.'}
                    >
                      <span style={{ display: 'inline-flex' }}>{chip}</span>
                    </Tooltip>
                  ) : chip;
                })}
              </Box>
              {/* Sub-territories (e.g. US states, Canadian provinces) reveal once
                  their parent country is selected. */}
              {group.countries.filter(({ country: c, regions }) => regions.length > 0 && territoriesConsidering.includes(c.label)).map(({ country: c, regions }) => (
                <Box key={`${c.label}-regions`} sx={{ mt: 1.25, ml: 0.5, pl: 1.75, borderLeft: `2px solid ${t.goldDim}` }}>
                  <Typography sx={{ color: t.textFaint, fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', mb: 0.75 }}>{c.label.toUpperCase()} · REGIONS</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {regions.map((r) => {
                      const ron = territoriesConsidering.includes(r.label);
                      const rdisabled = !ron && atTerritoryLimit;
                      return (
                        <Chip
                          key={r.label} label={r.label} size="small" onClick={() => !rdisabled && toggleTerritory(r.label)}
                          sx={{ cursor: rdisabled ? 'not-allowed' : 'pointer', opacity: rdisabled ? 0.4 : 1, fontWeight: 600, borderRadius: '8px', bgcolor: ron ? t.gold : 'transparent', color: ron ? (mode === 'dark' ? '#000' : '#fff') : t.textSecondary, border: `1px solid ${ron ? t.gold : t.border}`, '&:hover': { borderColor: t.gold } }}
                        />
                      );
                    })}
                  </Box>
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    );

    if (step === 2) return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ ...card, p: 3 }}>
          {sectionLabel('Schedule')}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2.5 }}>
            <TextField
              fullWidth
              required
              type="date"
              label="Filming Start"
              slotProps={{ inputLabel: { shrink: true } }}
              value={filmingStart}
              onChange={(e) => {
                // Moving the start date is not an edit of either linked field, so
                // derivation is handed back to the form and whichever of the two is
                // still auto-owned refreshes from the new start.
                scheduleDriver.current = null;
                setFilmingStart(e.target.value);
              }}
              sx={dateFieldSx}
            />
            <TextField
              fullWidth
              required
              type="number"
              label="Filming Duration (weeks)"
              value={filmingDuration}
              onChange={(e) => {
                // Marks this field as the one being typed in, so the schedule
                // effect derives the completion date from it rather than writing
                // back over it. Without this the field cannot be emptied.
                scheduleDriver.current = 'duration';
                setFilmingDuration(e.target.value);
              }}
              slotProps={{ htmlInput: { min: 1, step: 1 } }}
              sx={fieldSx}
            />
            <TextField
              fullWidth
              required
              type="date"
              label="Expected Completion"
              slotProps={{ inputLabel: { shrink: true } }}
              value={completionDate}
              onChange={(e) => {
                // Same rule as the duration field: editing this one makes it the
                // input, so the effect derives duration from it instead of
                // overwriting the date mid-edit.
                scheduleDriver.current = 'completion';
                setCompletionDate(e.target.value);
              }}
              sx={dateFieldSx}
            />
          </Box>
        </Box>

        <Box sx={{ ...card, p: 3 }}>
          {sectionLabel('Crew & cast')}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
            <FormControl fullWidth required sx={fieldSx}>
              <InputLabel>Camera Equipment</InputLabel>
              <Select<string[]>
                multiple value={cameraEquipment} input={<OutlinedInput label="Camera Equipment" />} MenuProps={menuProps}
                onChange={(e) => setCameraEquipment(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                renderValue={(sel) => <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{sel.map((v) => <Chip key={v} label={v} size="small" sx={goldChip} />)}</Box>}
              >
                {CAMERA_OPTIONS.map((c) => (
                  <MenuItem key={c} value={c}><Checkbox checked={cameraEquipment.includes(c)} size="small" sx={cbSx} /><ListItemText primary={c} /></MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField fullWidth required type="number" label="Crew Size" value={crewSize} onChange={(e) => setCrewSize(e.target.value)} sx={fieldSx} />
            <TextField fullWidth required type="number" label="Principal Cast" value={principalCast} onChange={(e) => setPrincipalCast(e.target.value)} sx={fieldSx} />
            <TextField fullWidth required type="number" label="Supporting Cast" value={supportingCast} onChange={(e) => setSupportingCast(e.target.value)} sx={fieldSx} />
          </Box>
        </Box>

        <Box sx={{ ...card, p: 3 }}>
          {sectionLabel('Creative context')}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
            {/* Chosen from the catalogue, not typed. Language is matched against
                cultural tests and grant eligibility by name, so "Eng" or a typo
                matched no rule and did so silently — the producer saw the answer
                accepted and nothing act on it. */}
            <Autocomplete
              multiple
              disableCloseOnSelect
              options={LANGUAGE_OPTIONS}
              groupBy={(o) => (COMMON_LANGUAGE_LABELS.includes(o.label)
                ? 'Most used'
                : o.group === 'Sign' ? 'Sign languages' : 'All languages')}
              getOptionLabel={(o) => o.label}
              isOptionEqualToValue={(a, b) => a.code === b.code}
              value={LANGUAGE_OPTIONS.filter((o) => primaryLanguages.includes(o.label))}
              onChange={(_, picked) =>
                setPrimaryLanguages(picked.slice(0, MAX_LANGUAGES).map((o) => o.label))}
              // The cap is enforced on the value above rather than by disabling
              // the input, so a producer at the limit can still swap one choice
              // for another instead of having to work out what to remove first.
              getOptionDisabled={(o) =>
                primaryLanguages.length >= MAX_LANGUAGES && !primaryLanguages.includes(o.label)}
              ListboxProps={{ style: { maxHeight: 320 } }}
              disablePortal={false}
              slotProps={{ popper: { modifiers: [{ name: 'preventOverflow', enabled: true }] } }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  required={primaryLanguages.length === 0}
                  label="Primary Language(s)"
                  placeholder={primaryLanguages.length ? '' : 'Start typing, e.g. English'}
                  helperText={`Up to ${MAX_LANGUAGES}. Sign languages are listed separately.`}
                  sx={fieldSx}
                />
              )}
              sx={{
                '& .MuiChip-root': { bgcolor: t.goldDim, color: t.textPrimary, fontWeight: 600 },
                '& .MuiChip-deleteIcon': { color: t.textSecondary },
                '& .MuiAutocomplete-clearIndicator, & .MuiAutocomplete-popupIndicator': {
                  color: t.textSecondary,
                },
              }}
            />
            {/* Chosen from the territories already selected, not typed. Free text
                meant a producer could name a territory the analysis had never been
                asked to consider, and the answer silently went nowhere. */}
            <TextField
              select
              fullWidth
              required
              label="Must Film In"
              value={mustFilmIn}
              onChange={(e) => setMustFilmIn(e.target.value)}
              sx={fieldSx}
              // Every other Select on this page passes menuProps, whose
              // disableScrollLock is what stops MUI from setting overflow:hidden
              // on the body when the menu opens. This one did not, so opening it
              // part-way down the page removed the scrollbar and the whole layout,
              // sidebar included, jumped.
              // renderValue so the closed field shows the territory alone. MUI
              // otherwise renders the chosen MenuItem's children into the input,
              // which would read "South Africa production country".
              slotProps={{
                select: {
                  MenuProps: menuProps,
                  renderValue: (v: unknown) =>
                    v === 'Undecided' ? 'Not decided yet' : String(v ?? ''),
                },
              }}
              helperText={
                mustFilmInOptions.length === 0
                  ? 'Select your territories in the previous step first.'
                  : 'The territory this production is committed to. It leads the ranking in your report.'
              }
            >
              {/* Grouping-only countries are left out: committing to "the United
                  States" says nothing a report can act on once states have been
                  picked, since the incentive lives at state level. */}
              {mustFilmInOptions.length === 0 ? (
                <MenuItem value="" disabled>No territories selected yet</MenuItem>
              ) : (
                [
                  <MenuItem key="__undecided" value="Undecided">Not decided yet</MenuItem>,
                  ...mustFilmInOptions.map((o) => (
                    <MenuItem key={o.label} value={o.label}>
                      {o.label}
                      {o.originHint && (
                        <Box component="span" sx={{ color: t.textFaint, fontSize: 12, ml: 1 }}>
                          {o.originHint}
                        </Box>
                      )}
                    </MenuItem>
                  )),
                ]
              )}
            </TextField>
            <FormControl fullWidth required sx={fieldSx}>
              <InputLabel>Target Audience</InputLabel>
              <Select<string[]>
                multiple value={targetAudience} input={<OutlinedInput label="Target Audience" />} MenuProps={menuProps}
                onChange={(e) => setTargetAudience(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                renderValue={(sel) => <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{sel.map((v) => <Chip key={v} label={AUDIENCE_OPTIONS.find((o) => o.v === v)?.l || v} size="small" sx={goldChip} />)}</Box>}
              >
                {AUDIENCE_OPTIONS.map((o) => (
                  <MenuItem key={o.v} value={o.v}><Checkbox checked={targetAudience.includes(o.v)} size="small" sx={cbSx} /><ListItemText primary={o.l} /></MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth required sx={fieldSx}>
              <InputLabel>Audience Skew</InputLabel>
              <Select value={audienceSkewChoice} label="Audience Skew" onChange={(e) => setAudienceSkewChoice(e.target.value)} MenuProps={menuProps}>
                <MenuItem value="">Not specified</MenuItem>
                <MenuItem value="female_leaning">Female-leaning</MenuItem>
                <MenuItem value="male_leaning">Male-leaning</MenuItem>
                <MenuItem value="balanced">Balanced</MenuItem>
                <MenuItem value="lgbtq_audience">LGBTQ+ audience</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Representation — strictly opt-in */}
          <Box sx={{ mt: 2.5, p: 2.5, borderRadius: '12px', border: `1px solid ${t.border}`, bgcolor: t.inputBg }}>
            <Typography sx={{ color: t.textPrimary, fontWeight: 700, mb: 0.5 }}>Representation (optional)</Typography>
            <Typography sx={{ color: t.textSecondary, fontSize: 12.5, mb: 2 }}>Share only if you want representation-focused festival and distributor matches. Leaving it blank changes nothing else.</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
              <FormControl fullWidth sx={fieldSx}>
                <InputLabel>Director / Lead Creator Gender</InputLabel>
                <Select value={representationGender} label="Director / Lead Creator Gender" onChange={(e) => setRepresentationGender(e.target.value)} MenuProps={menuProps}>
                  <MenuItem value="">Prefer not to say</MenuItem>
                  <MenuItem value="Woman">Woman</MenuItem>
                  <MenuItem value="Man">Man</MenuItem>
                  <MenuItem value="Non-binary">Non-binary</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth sx={fieldSx}>
                <InputLabel>Creator Communities</InputLabel>
                <Select<string[]>
                  multiple value={representationMinority} input={<OutlinedInput label="Creator Communities" />} MenuProps={menuProps}
                  onChange={(e) => setRepresentationMinority(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                  renderValue={(sel) => <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{sel.map((v) => <Chip key={v} label={v} size="small" sx={goldChip} />)}</Box>}
                >
                  {['LGBTQ+', 'Racial/Ethnic minority', 'Disability'].map((o) => (
                    <MenuItem key={o} value={o}><Checkbox checked={representationMinority.includes(o)} size="small" sx={cbSx} /><ListItemText primary={o} /></MenuItem>
                  ))}
                </Select>
                <FormHelperText sx={{ color: t.textSecondary }}>Optional · select any that apply</FormHelperText>
              </FormControl>
            </Box>
          </Box>
        </Box>
      </Box>
    );

    // Step 3 — Review & Generate
    const reviewRows: { label: string; value: string }[] = [
      { label: 'Script file', value: file?.name || '—' },
      { label: 'Project title', value: title || '—' },
      { label: 'Format', value: format || '—' },
      { label: 'Genre(s)', value: genres.join(', ') || '—' },
      { label: 'Budget', value: fmtBudget },
      { label: 'Production country', value: country + (stateProvince ? ` · ${stateProvince}` : '') || '—' },
      // The counted list, so the review names exactly what is being submitted.
      { label: 'Territories', value: openToAll ? 'Open to all' : (countedTerritories.join(', ') || 'Not specified') },
      { label: 'Production priority', value: PRIORITY_OPTIONS.find((p) => p.value === productionPriority)?.label || '—' },
      { label: 'Filming start', value: filmingStart || 'Not specified' },
      { label: 'Filming duration', value: filmingDuration ? `${filmingDuration} weeks` : 'Not specified' },
      { label: 'Expected completion', value: completionDate || '—' },
      { label: 'Camera equipment', value: cameraEquipment.join(', ') || 'Not specified' },
      { label: 'Primary language(s)', value: primaryLanguages.join(', ') || 'Not specified' },
    ];
    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' }, gap: 3, alignItems: 'start' }}>
        <Box sx={{ ...card, p: 3 }}>
          {sectionLabel('Review your analysis')}
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {reviewRows.map((r, i) => (
              <Box key={r.label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1.4, borderTop: i === 0 ? 'none' : `1px solid ${t.borderSoft}` }}>
                <Typography sx={{ color: t.textSecondary, fontSize: 13.5 }}>{r.label}</Typography>
                <Typography sx={{ color: t.textPrimary, fontSize: 13.5, fontWeight: 600, textAlign: 'right', maxWidth: '60%' }}>{r.value}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Transparency notice, not a consent mechanism: deliberately has no
              checkbox, and sits above the consent block so the core AI
              processing is not confused with the optional Production
              Intelligence tick box below it. The no-training sentence is
              omitted on purpose, see the TODO in TermsOfService.tsx section 8.2:
              the provider's training terms are not verified anywhere in this
              repository, so asserting it here would be a claim we cannot stand
              behind. Add it only once those terms are confirmed. */}
          <Box sx={{ ...card, p: 3, borderColor: t.gold }}>
            {sectionLabel('How your script is handled')}
            <Typography sx={{ color: t.textSecondary, fontSize: 13, lineHeight: 1.75 }}>
              To generate your report, we transmit your script text over an encrypted connection to the Google
              Gemini API for analysis. We do not send your script to other AI providers if Gemini is unavailable.
              We do not store the uploaded file itself, sell your script, or submit it for advertising or model
              improvement. Full detail, including the limits of our assurances about provider data handling, is in our{' '}
              <Link href="/privacy" target="_blank" rel="noopener noreferrer" sx={{ color: t.gold }}>Privacy Policy</Link>.
            </Typography>
          </Box>

          <Box sx={{ ...card, p: 3 }}>
            {sectionLabel('Confirm & consent')}
            <FormControlLabel
              sx={{ alignItems: 'flex-start', m: 0, mb: 1.5 }}
              control={<Checkbox checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} sx={{ ...cbSx, pt: 0 }} />}
              label={<Typography sx={{ color: t.textSecondary, fontSize: 13 }}>I accept the <Link href="/terms" target="_blank" rel="noopener noreferrer" sx={{ color: t.gold }}>Terms of Service</Link>, <Link href="/privacy" target="_blank" rel="noopener noreferrer" sx={{ color: t.gold }}>Privacy Policy</Link> and Acceptable Use Policy.</Typography>}
            />
            {/* Required only for the formats whose eligibility is unverified, so
                the consent screen does not grow a checkbox for producers it does
                not apply to. */}
            {formatNeedsCheck && (
              <FormControlLabel
                sx={{ alignItems: 'flex-start', m: 0, mb: 1.5 }}
                control={(
                  <Checkbox
                    checked={acceptedFormatEligibility}
                    onChange={(e) => setAcceptedFormatEligibility(e.target.checked)}
                    sx={{ ...cbSx, pt: 0 }}
                  />
                )}
                label={(
                  <Typography sx={{ color: t.textSecondary, fontSize: 13 }}>
                    I understand that eligibility for {format.toLowerCase()} projects is set by each individual
                    programme, that any rebate marked unconfirmed in my report is modelled as though the programme
                    accepts this format without that having been established, and that I must confirm eligibility with
                    the programme or film commission before relying on those figures.
                  </Typography>
                )}
              />
            )}
            <FormControlLabel
              sx={{ alignItems: 'flex-start', m: 0 }}
              control={<Checkbox checked={biConsent} onChange={(e) => setBiConsent(e.target.checked)} sx={{ ...cbSx, pt: 0 }} />}
              label={<Typography sx={{ color: t.textSecondary, fontSize: 13 }}>Optionally contribute pseudonymised production metadata to Business Intelligence benchmarks. <Box component="span" sx={{ color: t.textFaint }}>(Optional — never affects your report.)</Box></Typography>}
            />
          </Box>
          <Box sx={{ ...card, p: 3 }}>
            {sectionLabel('What happens next')}
            <Typography sx={{ color: t.textSecondary, fontSize: 13.5, lineHeight: 1.7 }}>
              Your script is analysed and cross-referenced against live incentive, festival and distribution data. Estimated turnaround is <Box component="span" sx={{ color: t.textPrimary, fontWeight: 700 }}>2–4 minutes</Box>. You can leave this page — the finished report appears in your Reports.
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  };

  const isLast = step === STEPS.length - 1;

  // Tell the tour when the Generate button finally exists. The tour starts on
  // arrival, when only the first step's anchors are in the DOM, so it cannot
  // point at Generate until the user has actually reached the review step.
  useEffect(() => {
    if (isLast) window.dispatchEvent(new Event('pc:wizard-final-step'));
  }, [isLast]);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: t.pageBg }}>
      {isDesktop ? (
        <Box sx={{ width: collapsed ? SIDEBAR_COLLAPSED_W : SIDEBAR_W, flexShrink: 0, position: 'sticky', top: 0, height: '100vh', transition: 'width .22s ease' }}>
          <Sidebar collapsed={collapsed} onToggleCollapse={toggleCollapsed} />
        </Box>
      ) : (
        <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} PaperProps={{ sx: { border: 'none' } }}>
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </Drawer>
      )}

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Top bar */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, px: { xs: 2, md: 5 }, py: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            {!isDesktop && <IconButton onClick={() => setMobileOpen(true)} sx={{ color: t.textPrimary }}><MenuIcon /></IconButton>}
            <IconButton onClick={handleBack} sx={{ border: `1px solid ${t.border}`, borderRadius: '10px', color: t.textPrimary }}><ArrowBack sx={{ fontSize: 20 }} /></IconButton>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.18em', color: t.textSecondary }}>NEW ANALYSIS</Typography>
              <Typography sx={{ fontSize: { xs: 22, md: 30 }, fontWeight: 800, color: t.textPrimary, lineHeight: 1.1 }}>{STEPS[step].title}</Typography>
              <Typography sx={{ fontSize: 13, color: t.textSecondary, mt: 0.5 }}>{STEPS[step].subtitle}</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <SegmentedToggle
              radius={12}
              value={mode}
              onChange={(v) => v !== mode && toggle()}
              options={[
                { value: 'light', icon: <LightModeOutlined sx={{ fontSize: 18 }} /> },
                { value: 'dark', icon: <DarkModeOutlined sx={{ fontSize: 18 }} /> },
              ]}
            />
            {isLast ? (
              <Button data-tour="wizard-generate" onClick={handleGenerate} variant="contained" disabled={processing} startIcon={processing ? <CircularProgress size={16} sx={{ color: 'inherit' }} /> : undefined} sx={{ whiteSpace: 'nowrap' }}>{processing ? 'Generating…' : 'Generate report'}</Button>
            ) : (
              <Button data-tour="wizard-continue" onClick={handleContinue} variant="contained" sx={{ whiteSpace: 'nowrap' }}>Continue</Button>
            )}
            <Box sx={{ display: { xs: 'none', sm: 'inline-flex' } }}><NotificationBell /></Box>
          </Box>
        </Box>

        {/* Stepper — connected nodes; the link between two nodes fills gold as a
            step completes, so it visibly "flows" the user toward the next one. */}
        {!processing && (
        <Box data-tour="wizard-steps" sx={{ px: { xs: 2, md: 5 }, mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
            {STEPS.map((s, i) => {
              const done = i < step;
              const active = i === step;
              const clickable = i <= step || stepValid.slice(0, i).every(Boolean);
              return (
                <Fragment key={s.key}>
                  <Box
                    onClick={() => clickable && setStep(i)}
                    sx={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1,
                      flexShrink: 0, width: { xs: 42, md: 132 }, textAlign: 'center',
                      cursor: clickable ? 'pointer' : 'default', opacity: clickable ? 1 : 0.5,
                      '&:hover .pc-node': clickable && !done && !active ? { borderColor: t.gold, color: t.textPrimary } : {},
                    }}
                  >
                    <Box
                      className="pc-node"
                      sx={{
                        width: 34, height: 34, flexShrink: 0, borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 800, fontSize: 13,
                        bgcolor: done || active ? t.gold : 'transparent',
                        color: done || active ? (mode === 'dark' ? '#000' : '#fff') : t.textSecondary,
                        border: done || active ? 'none' : `1px solid ${t.border}`,
                        boxShadow: active ? `0 0 0 4px ${t.goldDim}` : 'none',
                        transition: reducedMotion ? 'none' : 'background-color .3s ease, box-shadow .3s ease, color .3s ease',
                      }}
                    >
                      {done ? <Check sx={{ fontSize: 18 }} /> : String(i + 1).padStart(2, '0')}
                    </Box>
                    <Typography sx={{ display: { xs: 'none', md: 'block' }, fontSize: 12.5, fontWeight: active || done ? 700 : 600, lineHeight: 1.3, color: active || done ? t.textPrimary : t.textSecondary }}>
                      {s.title}
                    </Typography>
                  </Box>
                  {i < STEPS.length - 1 && (
                    <Box sx={{ flex: 1, height: 3, mt: '15.5px', mx: { xs: 0.5, md: 1 }, borderRadius: 3, bgcolor: t.border, position: 'relative', overflow: 'hidden' }}>
                      {/* Fill via transform (not width) so it stays on the GPU and
                          never triggers layout — origin-left makes it flow rightward. */}
                      <Box
                        sx={{
                          position: 'absolute', inset: 0, borderRadius: 3, bgcolor: t.gold,
                          transformOrigin: 'left',
                          transform: done ? 'scaleX(1)' : 'scaleX(0)',
                          transition: reducedMotion ? 'none' : 'transform .5s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      />
                    </Box>
                  )}
                </Fragment>
              );
            })}
          </Box>
        </Box>
        )}

        {/* Step content — spans the full width of the main column */}
        <Box sx={{ flex: 1, px: { xs: 2, md: 5 }, pb: 6, width: '100%' }}>
          {processing ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 3, py: { xs: 6, md: 10 }, px: 3, maxWidth: 520, mx: 'auto' }}>
              <CircularProgress sx={{ color: t.gold }} size={48} />
              <Box>
                <Typography sx={{ color: t.textPrimary, fontSize: 22, fontWeight: 800, mb: 1 }}>Analysing “{title}”…</Typography>
                <Typography sx={{ color: t.textSecondary }}>Cross-referencing incentives, festivals and distribution data. This usually takes 2–4 minutes.</Typography>
              </Box>
              <Button
                variant="outlined"
                onClick={() => { leftDuringProcessing.current = true; navigate('/dashboard'); }}
                sx={{ mt: 1 }}
              >
                Continue in background
              </Button>
              <Typography sx={{ color: t.textSecondary, fontSize: 12.5 }}>
                You can keep using Prodculator, we'll notify you when the report is ready.
              </Typography>
            </Box>
          ) : (
            // key={step} remounts on each step change so the content glides in
            // rather than snapping — a small motion cue that the flow advanced.
            <Box
              key={step}
              sx={reducedMotion ? undefined : {
                animation: 'pcStepIn .34s cubic-bezier(0.22, 1, 0.36, 1)',
                '@keyframes pcStepIn': {
                  from: { opacity: 0, transform: 'translateY(10px)' },
                  to: { opacity: 1, transform: 'none' },
                },
              }}
            >
              {renderStep()}
            </Box>
          )}
        </Box>
      </Box>

      {/* First-visit guided tour of the analysis flow */}
      <WizardTour />
    </Box>
  );
}

export default AnalysisWizard;
