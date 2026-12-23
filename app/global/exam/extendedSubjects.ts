import type {StudyModule} from "@/features/ai-tutor/coursePractice";
import type {SchoolSubject} from "./catalogue";
type Row=string;
type Topic=readonly [id:string,title:string,method:string,example:string,items:readonly Row[]];
type AdditionalSubject=Exclude<SchoolSubject,"mathematics"|"english"|"physics"|"chemistry">;
export type WrittenTask={prompt:string;guidance:string};
const data:Record<AdditionalSubject,readonly Topic[]>={
biology:[
["cells","Cell structure and organisation","Relate cell structures to functions; compare plant, animal and bacterial cells. Levels of organisation progress from cells to tissues, organs and systems.","Root hair cells have a long extension, increasing surface area for water and ion uptake.",[
"Which structure controls movement into and out of an animal cell?|Cell membrane|Nucleus|Ribosome|Cell wall|The selectively permeable membrane regulates exchange.",
"Where is most aerobic ATP production in a eukaryotic cell?|Mitochondrion|Golgi apparatus|Vacuole|Nucleolus|Mitochondria contain membranes supporting oxidative phosphorylation.",
"Which feature distinguishes typical plant cells from animal cells?|Cellulose cell wall|Ribosomes|Cytoplasm|DNA|Both cell types contain DNA and ribosomes.",
"Which level includes several tissues performing a common function?|Organ|Cell|Population|Organelle|Organs consist of coordinated tissues.",
"Why do root hair cells have extensions?|Increase surface area for absorption|Decrease osmosis|Store more chlorophyll|Prevent mineral uptake|More contact with soil improves uptake."]],
["transport","Diffusion, osmosis and active transport","Diffusion follows a concentration gradient; osmosis is net water movement across a selectively permeable membrane; active transport uses energy against a gradient.","A plant cell placed in concentrated salt solution loses water and may plasmolyse.",[
"Net movement of particles down a concentration gradient is called?|Diffusion|Active transport|Mitosis|Transpiration|Random particle motion produces net movement down a gradient.",
"Which process specifically involves water through a partially permeable membrane?|Osmosis|Digestion|Photosynthesis|Respiration|Osmosis concerns water potential differences.",
"What usually happens to a plant cell in pure water?|Becomes turgid|Shrinks and plasmolyses|Loses all DNA|Bursts immediately|The wall resists swelling as water enters.",
"Mineral ions enter a root cell against a gradient by?|Active transport|Simple diffusion|Evaporation|Osmosis|Transport proteins require energy to move against the gradient.",
"Why is a thin gas exchange surface efficient?|Short diffusion distance|High resistance to diffusion|No capillary supply|Reduced surface area|A shorter path increases diffusion rate."]],
["nutrition","Biological molecules and nutrition","Carbohydrates supply energy, lipids store energy and form membranes, proteins have structural and enzyme functions. Enzyme activity depends on conditions.","Amylase hydrolyses starch; high temperatures can denature enzymes.",[
"Which reagent is used in a common test for starch?|Iodine solution|Benedict solution|Biuret reagent|Limewater|Starch turns iodine blue-black.",
"Which nutrient provides amino acids for growth?|Protein|Water|Mineral salts|Starch|Digestion breaks proteins into amino acids.",
"An enzyme is most commonly a type of what molecule?|Protein|Starch|Fatty acid|Mineral|Most enzymes are proteins with specific active sites.",
"Why can very high temperatures stop an enzyme working?|Alter the active site's structure|Increase substrate permanently|Turn enzymes into minerals|Remove all water from substrate|Denaturation changes active-site shape.",
"Which organ produces bile?|Liver|Pancreas|Stomach|Colon|The liver produces bile; the gallbladder stores it."]],
["energy","Photosynthesis and respiration","Photosynthesis converts light energy into chemical energy using carbon dioxide and water. Respiration transfers chemical energy to ATP; oxygen is required for aerobic respiration.","In bright light, carbon dioxide can limit photosynthesis if all other conditions are suitable.",[
"Which gas is released during photosynthesis?|Oxygen|Carbon dioxide|Nitrogen|Methane|Oxygen comes from splitting water.",
"Which pigment absorbs light for photosynthesis?|Chlorophyll|Haemoglobin|Melanin|Insulin|Chlorophyll absorbs light in chloroplasts.",
"Which is a product of aerobic respiration?|Carbon dioxide|Chlorophyll|Starch only|Nitrogen|Aerobic respiration releases carbon dioxide and water.",
"Yeast fermenting sugar produces ethanol and what gas?|Carbon dioxide|Oxygen|Helium|Hydrogen chloride|Alcoholic fermentation releases CO₂.",
"Which factor can limit photosynthesis even under bright light?|Carbon dioxide concentration|Number of petals alone|Soil colour always|Stem diameter always|Low CO₂ can restrict carbon fixation."]],
["circulation","Plant and animal transport","Xylem conducts water and minerals; phloem translocates sugars. Blood circulation supplies oxygen and removes wastes; vessels differ in structure and function.","Arteries have relatively thick elastic muscular walls to accommodate higher pressure.",[
"Which tissue transports sugars from leaves?|Phloem|Xylem|Epidermis|Cork|Phloem translocates organic solutes.",
"Which vessels support exchange with body tissues?|Capillaries|Aorta|Vena cava|Pulmonary artery|Thin capillary walls allow exchange.",
"What carries most oxygen in human blood?|Haemoglobin in red cells|Platelets|Plasma glucose|White cell nuclei|Haemoglobin binds oxygen reversibly.",
"Which chamber pumps blood into the aorta?|Left ventricle|Right ventricle|Left atrium|Right atrium|The left ventricle supplies systemic circulation.",
"Water loss from plant aerial surfaces is called?|Transpiration|Translocation|Pollination|Germination|Water vapour escapes largely through stomata."]],
["genetics","Heredity, mitosis and meiosis","Genes are DNA sequences; alleles are variants. Mitosis preserves chromosome number; meiosis halves it and increases genetic variation.","Aa × Aa gives genotypes AA:Aa:aa in ratio 1:2:1 for a simple Mendelian trait.",[
"Which division produces gametes in humans?|Meiosis|Mitosis|Binary fission|Budding|Meiosis reduces the chromosome number.",
"Which molecule carries hereditary information?|DNA|Glycogen|Cellulose|Cholesterol|DNA stores sequence information.",
"For Aa × aa, what fraction of offspring is expected to be aa?|1/2|1/4|3/4|All|Each parent contributes one allele; only one parent supplies A.",
"How many chromosomes are in a typical human gamete?|23|46|22|92|A haploid gamete has 23 chromosomes.",
"Which process creates new allele combinations during meiosis?|Crossing over|DNA translation|Binary fission|Osmosis|Exchange between homologous chromosomes reshuffles alleles."]],
["reproduction","Reproduction and development","Sexual reproduction combines gametes; asexual reproduction can produce genetically similar offspring. Plant pollination transfers pollen before fertilisation.","After pollination, a pollen tube can grow through the style to an ovule.",[
"Transfer of pollen to a stigma is called?|Pollination|Fertilisation|Germination|Transpiration|Pollination precedes fusion of gametes.",
"Which is an example of asexual reproduction?|Budding in yeast|Fusion of sperm and egg|Cross-pollination|Meiosis alone|Budding uses one parent.",
"Which structure develops into a seed after fertilisation?|Ovule|Stigma|Anther|Petal|The fertilised ovule becomes the seed.",
"Which condition is necessary for most seed germination?|Water|Light in every species|Fertiliser always|High salinity|Water activates metabolism in the seed.",
"What is a major benefit of sexual reproduction?|Genetic variation|Identical offspring always|No need for gametes|Zero energy expenditure|New allele combinations can improve variation."]],
["ecology","Ecology and nutrient cycles","Food chains show energy transfer. Producers capture energy, consumers feed and decomposers recycle nutrients. Population dynamics involve biotic and abiotic factors.","Grass → grasshopper → frog describes two consumer levels after the producer.",[
"Which organism is the producer in a grass–goat chain?|Grass|Goat|Tick|Eagle|Grass converts light into organic compounds.",
"Which organisms return nutrients from dead matter?|Decomposers|Primary producers only|Herbivores only|All predators|Bacteria and fungi break down organic matter.",
"Why is less energy available at higher trophic levels?|Energy is transferred to surroundings and waste|Energy doubles each transfer|All matter disappears|Predators make light|Respiration and incomplete consumption reduce transfer.",
"Which is an abiotic factor?|Temperature|Competition|Predation|Parasitism|Temperature is a non-living environmental factor.",
"Which relationship benefits both organisms?|Mutualism|Parasitism|Predation|Competition always|Both partners gain a benefit."]],
["evolution","Variation, adaptation and classification","Natural selection acts on heritable variation. Classify organisms using shared characteristics and evolutionary relationships.","A heritable trait improving survival in a particular environment may become more common over generations.",[
"What acts as raw material for natural selection?|Heritable variation|Identical genotypes|Learned facts alone|A fixed population size|Selection changes frequencies of heritable variants.",
"Which rank is more specific than genus?|Species|Family|Order|Kingdom|A genus contains one or more species.",
"Which feature defines mammals?|Mammary glands|Feathers|Gills throughout life|Cell walls|Mammary glands produce milk.",
"Why can a cactus have reduced leaves?|Reduce water loss|Increase water loss always|Prevent all gas exchange|Absorb starch from soil|Reduced leaf area can limit transpiration.",
"Selection changes populations primarily over what timescale?|Generations|A single thought|A single meal|No passage of time|Differential survival and reproduction alter inherited frequencies."]],
["homeostasis","Coordination, excretion and homeostasis","Nervous and endocrine systems coordinate responses. Negative feedback maintains internal conditions; kidneys regulate fluid and solute balance.","If body temperature increases, sweating and skin vasodilation can aid heat loss.",[
"Which hormone helps lower elevated blood glucose?|Insulin|Adrenaline|Glucagon|Thyroxine|Insulin supports glucose uptake and storage.",
"Which organ filters blood to form urine?|Kidney|Heart|Lung|Spleen|Nephrons process filtrate to form urine.",
"Which response helps the body lose heat?|Sweating|Shivering|Skin vasoconstriction|Reduced evaporation|Evaporation transfers heat from skin.",
"A reflex action is generally what?|Rapid and involuntary|Always a learned speech|Very slow digestion|Only hormonal growth|Reflex pathways produce quick automatic responses.",
"What is negative feedback?|A response opposing the initial change|A response amplifying every change|No response at all|Only a negative emotion|Feedback counteracts departure from a regulated range."]],
],
economics:[
["scarcity","Scarcity, choice and opportunity cost","Resources are limited relative to wants. Choice creates opportunity cost: the value of the next-best alternative forgone.","If a student chooses revision over a paid shift, the forgone shift is an opportunity cost.",[
"What is opportunity cost?|Next-best alternative forgone|Every possible alternative added|Cash in a wallet only|Total revenue|Economic cost includes the next-best rejected option.",
"Which factor of production is a machine?|Capital|Land|Labour|Entrepreneurship|Produced tools used in production are capital.",
"What problem arises because resources are limited?|Scarcity|Unlimited output|Zero wants|Equal prices always|Scarcity makes allocation necessary.",
"Which point on a PPF shows productive efficiency?|On the frontier|Outside the frontier|Every interior point|Any point with zero output|On the frontier, increasing one output requires sacrificing another.",
"Productive resources used to grow crops on a farm include soil as?|Land|Labour|Industrial capital|Revenue|Land includes natural resources."]],
["demand","Demand, supply and equilibrium","Demand describes quantities consumers will buy at different prices, other things equal. Supply describes quantities sellers offer. Equilibrium balances the two.","At a price where demand is 100 and supply is 100, there is no shortage or surplus in the basic model.",[
"A fall in own price usually causes demand quantity to?|Increase|Decrease|Become fixed|Shift left automatically|The demand curve is traversed; other factors are held constant.",
"Which shifts demand right for a normal good?|Higher consumer income|Lower preference for the good|Higher own price only|Lower population|Normal-goods demand increases with income.",
"Quantity demanded exceeds quantity supplied. What exists?|Shortage|Surplus|Equilibrium|Perfect balance|Demand exceeds available supply.",
"Lower production cost usually shifts supply?|Right|Left|Nowhere necessarily in the basic model|Vertically into demand|At each price suppliers can offer more.",
"What determines competitive equilibrium price?|Intersection of supply and demand|Demand alone|Government spending alone|Average wages only|The intersection clears the market in the simple model."]],
["elasticity","Elasticities and revenue","Price elasticity of demand measures responsiveness of quantity demanded to price. Use percentage change in quantity divided by percentage change in price; use the magnitude to classify.","If price rises 10% and quantity falls 20%, PED magnitude is 2 (elastic).",[
"Quantity falls 12% when price rises 6%. PED magnitude?|2|0.5|6|12|12 divided by 6 equals 2.",
"If PED magnitude is 0.4, demand is?|Inelastic|Elastic|Unit elastic|Perfectly elastic|Magnitude below one is inelastic.",
"Which feature typically makes demand more elastic?|Many close substitutes|No alternatives|Essential urgent use|Short adjustment time|Substitutes make switching easier.",
"If supply rises 15% when price rises 5%, PES equals?|3|0.33|10|75|Percentage supply change divided by price change.",
"Total revenue equals?|Price × quantity sold|Profit plus debt always|Quantity divided by price|Costs × revenue|Revenue is receipts before expenses."]],
["production","Production, costs and productivity","Distinguish fixed and variable costs; total cost is their sum, average cost is cost per unit. Productivity measures output per unit of input.","At output 100, fixed cost ₦1,000 and variable cost ₦3,000 give average cost ₦40.",[
"Fixed costs do not vary with what in the short run?|Output|Time in all circumstances|Prices in all circumstances|Ownership forever|Fixed cost is independent of current output.",
"TC=₦6,000 and output=200. Average cost?|₦30|₦3|₦1,200|₦5,800|6000 divided by 200.",
"Revenue ₦10,000 minus total cost ₦7,000 gives profit of?|₦3,000|₦17,000|₦7,000|₦1,000|Profit is revenue less cost.",
"Output rises from 40 to 60 with same hours. Productivity?|Increases|Falls|Always halves|Zero|Output per hour increases.",
"Economies of scale mean long-run average cost tends to?|Fall as scale expands within the relevant range|Always increase|Equal revenue|Become negative|Scale advantages reduce unit cost."]],
["markets","Market structures and market failure","Competition, monopoly and oligopoly differ in market power. Externalities, public goods and imperfect information can create inefficiency.","Pollution from a factory may impose costs on people outside the buyer-seller transaction.",[
"Which describes a monopoly in a simple model?|One dominant seller without close substitutes|Many identical sellers|Only one buyer always|No producers|Single-seller market power defines monopoly.",
"Pollution imposed on third parties is a?|Negative externality|Positive subsidy|Public revenue|Private benefit only|External costs are borne by others.",
"A public good is generally non-rival and?|Non-excludable|Expensive always|Imported|Perishable|People cannot readily be excluded from use.",
"A price floor above equilibrium may cause?|Surplus|Shortage|No supply|Exactly equal quantities|Quantity supplied exceeds demand.",
"Which policy can internalise a negative externality?|A tax reflecting external cost|Ban all demand regardless of cause|Pay polluters per unit|Ignore costs|A corrective tax can incorporate external costs into prices."]],
["national","National income and economic growth","GDP measures value of final output within a territory. Real GDP adjusts for prices. Per capita GDP divides by population; it does not measure wellbeing fully.","Nominal GDP rises 10% while prices rise: real growth may be lower than 10%.",[
"Which is counted as final GDP output?|A new finished bicycle sold to a household|The same bicycle resold repeatedly|Unpaid household chore always|Previously produced asset price gain|New final goods and services count.",
"Real GDP is adjusted for?|Price changes|Population only|Exchange rates only|Weather only|Real measures use constant prices.",
"GDP per capita equals GDP divided by?|Population|Exports|Number of firms|Interest rate|Population is the denominator.",
"Which can raise long-run productive capacity?|Investment in education and capital|Destroying productive assets|Persistent underinvestment|Shortening all working lives without replacement|Skills and investment can raise productivity.",
"Why is GDP alone incomplete as a welfare measure?|It omits distribution and many non-market outcomes|It directly measures happiness|It includes all pollution costs|It is always equal per person|GDP measures production, not comprehensive wellbeing."]],
["inflation","Inflation, unemployment and labour","Inflation is a sustained rise in general prices. Distinguish demand-pull and cost-push effects. Unemployment concerns people in the labour force seeking work.","Rising energy input costs may raise firms' prices and contribute to cost-push inflation.",[
"Inflation refers to?|A general rise in prices over time|Price rise of only one item necessarily|Rising real output always|Falling wages alone|Inflation concerns the price level.",
"If CPI rises from 120 to 126, inflation is?|5%|6%|20%|26%|Change 6 divided by 120 times 100.",
"Which is a cost-push pressure?|Higher energy input costs|Lower production costs|Falling demand alone|A falling tax on inputs|Higher input costs may raise prices.",
"Structural unemployment can arise from?|Mismatch between skills and available jobs|Holiday every employed person takes|All vacancies being filled|Zero technological change always|Skills mismatch can persist across industries.",
"Unexpected inflation reduces the purchasing power of?|Fixed nominal cash holdings|All real assets equally|Future newly issued money always by exactly 100%|All wages in every contract|Cash buys less as general prices rise."]],
["policy","Fiscal and monetary policy","Fiscal policy changes taxation and government spending; monetary policy changes financial conditions. Effects depend on transmission, timing and economic conditions.","A policy rate rise can increase borrowing costs and reduce interest-sensitive spending.",[
"Which is a fiscal policy tool?|Government spending|Central bank policy rate|Commercial bank ATM hours|Share price|Public spending is a fiscal instrument.",
"Which institution usually sets a monetary policy rate?|Central bank|Local market stall|Private borrower|School board|Central banks implement monetary policy.",
"All else equal, a rate rise can reduce?|Interest-sensitive demand|Price of every asset exactly|Public population|All tax rates|More expensive credit can weaken borrowing and spending.",
"Budget deficit means government spending exceeds?|Revenue over the period|Population|Money supply|GDP in every case|A deficit is expenditure minus revenue.",
"Which is an automatic stabiliser?|Income tax receipts falling as incomes fall|A one-off unrelated company sale|A fixed ruler|Exchange rate peg alone|Tax receipts and benefits adjust with economic activity."]],
["trade","International trade and exchange rates","Comparative advantage depends on relative opportunity costs, not absolute productivity. Exchange rates affect domestic currency costs of imports and exports.","If domestic money depreciates, imports may cost more in domestic currency, other things equal.",[
"Comparative advantage is based on?|Lower opportunity cost|Largest population|Highest money wage only|Absolute output only|Relative opportunity costs explain specialisation gains.",
"Which is a tariff?|Tax on imports|Direct household wage|Domestic rent contract|Export quantity itself|Tariffs charge imports.",
"When the domestic currency depreciates, imports generally become?|More costly in domestic currency|Always free|Guaranteed cheaper|Unaffected in any circumstance|Foreign currency costs more domestic currency.",
"Balance of trade in goods is?|Goods exports minus goods imports|All bank deposits|Total tax revenue|All domestic wages|It measures the net goods trade flow.",
"Which may be a benefit of international trade?|Access to a wider variety of goods|No risks ever|Zero transport costs always|Equal income in every country|Specialisation and exchange expand choices."]],
["development","Money, banking and development","Money serves as medium of exchange, store of value and unit of account. Development includes health, education and output opportunities, distribution and institutions.","A country can grow GDP while some regions experience limited access to education and healthcare.",[
"Which is a function of money?|Medium of exchange|Guaranteed wealth creation|Unlimited borrowing|Fixed purchasing power always|Money facilitates transactions.",
"Commercial banks commonly provide?|Deposits and lending facilities|Exam grades|Only government tax policy|An official guarantee of investment returns|Intermediation connects savers and borrowers.",
"Why study income distribution alongside GDP?|Average output can conceal inequality|GDP proves equality|Distribution has no economic relevance|Every country has equal wages|Averages mask differences.",
"Which is an example of human capital?|Education and skills|A factory wall only|Cash inventory|Unexploited oil reserves|Human capital is productive knowledge and capability.",
"Which indicator complements income when assessing development?|Life expectancy|Only football scores|Colours of currency|Number of exam papers|Health outcomes capture another dimension of welfare."]],
],
government:[
["state","State, government and power","Distinguish state, nation and government; sovereignty concerns supreme legal authority. Legitimate authority is recognised as rightful.","A government may change after elections while the state continues.",[
"Which denotes a political community with territory, population and government?|State|Pressure group|Political party|Trade union|A state exercises authority within territory.",
"Which describes a nation's shared identity?|Common history or culture|A single tax rate always|One party only|A fixed population|Nationhood involves common identity.",
"Legitimacy concerns what?|Recognition of rightful authority|Size of tax receipts|Length of borders|Number of political offices|Legitimate power is accepted as justified.",
"Which concept means supreme authority in the state?|Sovereignty|Federal grants|Election turnout|Public opinion poll|Sovereignty is supreme governing authority.",
"Government differs from the state because government is?|The institutions and officeholders exercising authority|The territory alone|All citizens' cultural identity|A private business|Government acts on behalf of the state."]],
["constitution","Constitution and rule of law","A constitution defines institutions, powers and rights. Rule of law requires public authority to act under law, with independent adjudication.","Constitutional review may invalidate an unlawful executive action.",[
"What is a constitution?|Fundamental rules organising government|A campaign advert|A political party's membership list|A trade agreement alone|It defines powers and limits.",
"Rule of law implies officials are?|Subject to law|Above every law|Never accountable|Judges in every dispute|Law binds public officials too.",
"Which institution typically interprets law in disputes?|Judiciary|Campaign committee|Private broadcaster|Election observer only|Courts adjudicate legal disputes.",
"Which is a purpose of constitutional rights?|Limit unjustified interference with freedoms|Guarantee no restrictions under any circumstances|Prevent all elections|Abolish courts|Rights constrain public power and protect individuals.",
"A written constitution can be described as entrenched when amendment requires?|Special procedures beyond ordinary legislation|An informal speech|One newspaper report|No procedure|Entrenchment makes change procedurally harder."]],
["branches","Separation of powers and accountability","Legislatures make laws; executives administer policy; judiciaries resolve legal disputes. Checks and balances constrain abuse of power.","Legislative oversight can require officials to explain expenditure.",[
"Which branch typically passes legislation?|Legislature|Judiciary|Civil service alone|Electoral candidates|Legislatures enact laws.",
"Which branch generally implements public policy?|Executive|Judiciary|Private media only|Electoral register|Executive authorities administer policy.",
"Why protect judicial independence?|To support impartial adjudication|To permit courts to campaign|To guarantee government wins|To eliminate law|Independence reduces improper influence.",
"Which illustrates oversight?|Legislature examining executive spending|Minister ignoring audit findings|A party banning all criticism|A court selling goods|Oversight scrutinises executive action.",
"Checks and balances aim mainly to?|Limit concentration and misuse of power|Eliminate responsibility|Make one branch absolute|Stop all policy decisions|Institutions constrain one another."]],
["systems","Federal, unitary and confederal systems","Federal constitutions divide powers across levels with protected functions. A unitary system centralises ultimate constitutional authority.","Nigeria has federal, state and local government structures; constitutional details govern their powers.",[
"In a federation constitutional powers are typically?|Divided among levels of government|Held only by private firms|Assigned to one municipal council|Never defined|Federal arrangements distribute governing authority.",
"Which describes a unitary state?|Ultimate authority is constitutionally centralised|All regions are separate sovereign states|No central government|No laws|A unitary state may devolve powers without constitutional federalism.",
"A confederation typically consists of?|Member states retaining substantial sovereignty|A single centralised municipality|One corporation|One court|Independent members cooperate through common institutions.",
"Which can be a rationale for federalism?|Accommodating regional diversity|Preventing any regional participation|Ending all local services|Guaranteeing identical policy everywhere|Shared and regional authority can accommodate diversity.",
"Intergovernmental coordination is needed when?|Policy crosses levels of authority|No public institutions exist|Elections never occur|Every law is private|Shared challenges require coordination."]],
["democracy","Democracy, representation and elections","Democracy involves citizen participation, accountable institutions, competition and rights. A secret ballot helps reduce coercion.","An electoral body administers voting and counting under applicable law.",[
"What assists voters to choose freely without coercion?|Secret ballot|Public compulsory disclosure of each vote|Counting by candidates only|Removing alternatives|Vote secrecy protects independence.",
"Universal adult suffrage means?|Eligible adults may vote without discriminatory franchise restrictions|Only landowners vote|Only civil servants vote|Children automatically vote in every system|Adult franchise is widely available subject to lawful eligibility.",
"Which electoral system elects the candidate with most votes in a single constituency?|First-past-the-post|Proportional list always|Random appointment|Hereditary rule|A plurality wins under FPTP.",
"What is voter turnout?|Share of eligible or registered voters casting ballots, depending on definition|Number of candidates|Campaign budget|Seats in a court|Turnout measures participation rate.",
"Which supports credible elections?|Transparent counting and impartial administration|Intimidating opponents|Secret alteration of results|Excluding observation without justification|Fair procedures build confidence."]],
["parties","Parties, pressure groups and civil society","Political parties seek public office; pressure groups seek to influence decisions. Civil society can support participation and scrutiny.","A teachers' association advocating education funding is a pressure group.",[
"What distinguishes political parties from most pressure groups?|Parties seek control of government through office|Pressure groups always form government|Parties never organise|Both must be courts|Parties typically contest elections.",
"Which is a pressure group activity?|Advocating a policy change|Issuing binding court judgments|Printing legal tender|Appointing all judges|Interest groups influence policy.",
"What is a manifesto?|Statement of a party's policy commitments|A court verdict|A census register|A company invoice|Manifestos communicate planned policies.",
"Which promotes pluralism?|Multiple organised viewpoints|Prohibition of all opposition|One compulsory association|No public discussion|Pluralism recognises different interests.",
"Independent media can aid accountability by?|Investigating and reporting public decisions|Exercising legislative votes|Replacing every court|Issuing currency|Information enables public scrutiny."]],
["public","Public administration and citizenship","Civil servants implement policy professionally; citizenship entails legal membership, rights and civic duties. Public service standards promote impartiality.","A procurement process should use stated criteria and documented decisions.",[
"Professional civil service neutrality means?|Serving lawful government regardless of party preference|Campaigning with public funds|Ignoring every ministerial instruction|Choosing judges by popularity|Civil servants implement lawful policy impartially.",
"Which is a civic responsibility commonly expected?|Obey lawful laws|Disclose everyone's vote|Commit electoral fraud|Refuse all taxes regardless of law|Citizens owe duties under applicable law.",
"Public accountability includes?|Explain decisions and allow appropriate scrutiny|Avoid records|Keep every expenditure secret|Disregard complaints|Documented accountability enables review.",
"Which body often scrutinises public financial records?|Auditor-general or public audit institution|Political campaign team alone|Sports club|Private shop|Public audit assesses public spending.",
"Merit-based recruitment aims to select by?|Relevant competence and fair criteria|Family ties exclusively|Wealth alone|Political loyalty only|Merit systems aim for competence."]],
["history","Colonial rule and nationalist movements","Colonial administration used different systems. Nationalist movements pressed for self-government and independence through organisation, advocacy and negotiation.","Nigeria gained independence from Britain in 1960.",[
"Nigeria gained independence in which year?|1960|1914|1979|1999|Independence occurred in 1960.",
"Indirect rule relied heavily on?|Existing local rulers under colonial supervision|A federation of independent states|Every resident as colonial governor|No institutions|Traditional authorities administered under colonial oversight.",
"What was a central aim of nationalist movements?|Self-government and independence|Permanent foreign control|Ending all civic organisation|Abolishing education|Nationalists sought political autonomy.",
"The 1914 amalgamation joined which territories?|Northern and Southern Nigeria protectorates|Nigeria and Ghana|Lagos and Kenya|Nigeria and Senegal|British administration combined Northern and Southern protectorates.",
"A constitution during decolonisation commonly provided for?|Changing representative institutions and distribution of powers|Abolishing every assembly|No political arrangements|Private company pricing|Constitutional reforms shaped transition."]],
["international","International organisations and relations","International cooperation addresses diplomacy, development, peace and trade. Distinguish global and regional bodies.","ECOWAS is a West African regional organisation; the UN has worldwide membership.",[
"Which organisation focuses on West African regional cooperation?|ECOWAS|NATO|ASEAN|OPEC only|ECOWAS is the Economic Community of West African States.",
"Which is a central UN Charter aim?|International peace and security|Managing every local shop|Selecting every national legislature|Replacing all states|The UN promotes international cooperation and security.",
"What is diplomacy?|Negotiation and management of international relations|Only domestic tax collection|A school examination|A market sale|Diplomacy manages relations between actors.",
"An embassy generally represents?|A sending state's interests abroad|A supermarket chain|A local village only|All political parties worldwide|Embassies carry out diplomatic functions.",
"A treaty is generally?|An international agreement governed by international law|A private household receipt|A local campaign slogan|A sports score|Treaties establish international commitments."]],
["rights","Rights, participation and political culture","Political culture concerns orientations toward political institutions. Rights and responsibilities support participation, subject to lawful limits.","Peaceful petitioning enables citizens to raise a concern through recognised channels.",[
"Which is an example of civic participation?|Voting or peaceful petitioning|Falsifying results|Threatening opponents|Bribing officials|Participation expresses preferences lawfully.",
"Freedom of association generally protects?|Joining lawful groups voluntarily|Forcing others to join|No accountability|Every unlawful act|Association allows voluntary collective action.",
"An independent complaints mechanism helps?|Investigate grievances and improve accountability|Guarantee all complaints succeed|Prevent records|Remove all rights|Complaints enable review and remedy.",
"Which best describes political culture?|Shared political attitudes and expectations|A list of all prices|Weather patterns|The size of a legislature only|Political culture concerns beliefs about politics.",
"Which practice supports inclusion in public decisions?|Accessible consultation with affected groups|Allowing only one family to participate|Suppressing diverse opinions|Ignoring disability access|Inclusive consultation broadens participation."]],
],
accounting:[
["equation","Accounting equation and classification","Assets = liabilities + equity. Record transactions by their effect on resources and claims; expense reduces profit and equity.","Owner introduces ₦100,000 cash: assets and equity both increase.",[
"Assets ₦150,000 and liabilities ₦40,000. Equity?|₦110,000|₦190,000|₦40,000|₦150,000|Assets minus liabilities.",
"Which is a current asset?|Trade receivables due shortly|Long-term bank loan payable|Owner capital|Sales revenue|Receivables collectible soon are current assets.",
"Which is a liability?|Trade payables|Equipment owned|Cash|Prepaid rent|Payables represent obligations.",
"Owner invests cash into business. Effect?|Assets and equity increase|Assets and liabilities always increase|Equity decreases|No effect|Contribution increases both assets and owner's claim.",
"Drawings generally reduce?|Owner equity|Revenue directly|Trade receivables always|Loan principal always|Withdrawals reduce owner interest."]],
["double","Double-entry bookkeeping","Every entry has equal debit and credit values. Asset and expense increases are debits; liability, equity and income increases are credits.","Buy equipment for cash: debit equipment, credit cash.",[
"Cash sale: which accounts?|Debit cash, credit sales|Debit sales, credit cash|Debit cash, credit payables|Debit purchases, credit cash|Cash rises and revenue increases.",
"Pay supplier on credit account: which entry?|Debit payables, credit cash|Debit cash, credit payables|Debit sales, credit cash|Debit inventory, credit capital|Liability and asset decrease.",
"Receive a bank loan: entry?|Debit bank, credit loan payable|Debit loan payable, credit bank|Debit expense, credit revenue|Debit drawings, credit bank|Cash and liability rise.",
"Buy goods on credit for resale under a periodic system: entry?|Debit purchases, credit payables|Debit cash, credit purchases|Debit sales, credit capital|Debit receivables, credit bank|Purchases increase and creditor is owed.",
"An increase in rent expense is recorded on which side?|Debit|Credit|Both always|Neither|Expense accounts increase by debit."]],
["ledgers","Ledgers, journals and source documents","Source documents substantiate transactions. Journals record entries; ledger accounts classify them. A trial balance summarises ledger balances.","An invoice from a supplier supports the recording of a credit purchase.",[
"Which document usually supports a credit sale?|Sales invoice|Bank loan contract only|Birth certificate|Staff rota|A sales invoice records amounts due.",
"Which book first records routine transactions by type?|Book of prime entry|Balance sheet|Cash flow statement only|Share certificate|Books of prime entry organise initial records.",
"Which ledger lists amounts owed by customers?|Receivables ledger|Payables ledger|Non-current asset register only|Capital ledger alone|Customer balances belong in receivables.",
"Debit balance of a cash account commonly means?|Cash available|Sales revenue always|Loan outstanding|An expense by definition|Cash asset normally has debit balance.",
"What is the main function of a trial balance?|Check equality of recorded debits and credits|Prove every transaction is correct|Calculate cash flows directly|Set tax rate|Equality checks arithmetic, not every error."]],
["errors","Trial balance, errors and bank reconciliation","Equal totals do not prove correct classification. Reconcile cash book and statement using timing differences and errors.","A cheque issued but not yet presented reduces cash book, not bank statement balance yet.",[
"Which error may leave a trial balance balanced?|Complete omission of a transaction|One-sided posting|Wrong debit total only|Missing credit only|Omitting both entries preserves equality.",
"Which is a timing difference in bank reconciliation?|Unpresented cheque|Duplicate revenue posted forever|A misclassified sale|Cash theft by definition|Presentation timing affects statement versus books.",
"Bank charges appear on the statement but not cash book. Entry?|Debit bank charges, credit bank|Debit bank, credit bank charges|Debit sales, credit wages|No record needed|Charges reduce bank cash and increase expense.",
"Which account temporarily holds an unexplained trial balance difference?|Suspense account|Sales account always|Petty cash|Revenue reserve|Suspense holds a discrepancy pending investigation.",
"Debit and credit columns total differently. What should happen?|Investigate postings and arithmetic|Invent revenue to balance|Ignore difference|Delete cash transactions|Corrections require evidence."]],
["income","Income statement and inventory","Gross profit = net sales minus cost of sales. Cost of sales in a periodic inventory system = opening inventory + net purchases − closing inventory.","Sales ₦80,000; cost of sales ₦50,000: gross profit ₦30,000.",[
"Sales ₦100,000, cost of sales ₦60,000. Gross profit?|₦40,000|₦160,000|₦60,000|₦100,000|Subtract cost of sales.",
"Opening inventory ₦10,000, purchases ₦35,000, closing ₦8,000. Cost of sales?|₦37,000|₦53,000|₦43,000|₦27,000|10,000+35,000−8,000.",
"Gross profit ₦25,000 less expenses ₦18,000 gives profit?|₦7,000|₦43,000|₦18,000|₦25,000|Operating expenses reduce profit.",
"Which usually reduces net sales?|Sales returns|Loan received|Capital introduced|New equipment|Returns offset sales.",
"Closing inventory is usually shown as?|Current asset|Current liability|Equity contribution|Sales expense only|Inventory remains an asset until sold."]],
["adjustments","Accruals, prepayments and depreciation","Apply accrual accounting to the period earned or incurred. Depreciation allocates depreciable cost systematically over useful life.","Asset cost ₦100,000, residual ₦10,000, five years: straight-line depreciation ₦18,000 annually.",[
"An unpaid electricity bill for this period is?|Accrued expense and liability|Prepaid asset only|Revenue|Owner contribution|Expense incurred but unpaid creates liability.",
"Rent paid for next period is initially?|Prepayment asset|Revenue|Liability to customer|Depreciation|Future economic benefit remains.",
"Cost 60,000, residual 10,000, life 5 years. Annual straight-line depreciation?|10,000|12,000|14,000|50,000|Depreciable amount 50,000 divided by five.",
"Accumulated depreciation normally offsets?|Non-current asset carrying amount|Sales revenue|Bank balance directly|Capital contribution only|It reduces net book value.",
"Why recognise allowance for doubtful receivables?|Reflect expected non-collection|Guarantee all debts paid|Increase sales automatically|Remove current liabilities|Allowance estimates credit losses."]],
["position","Financial position and ratios","A statement of financial position lists assets, liabilities and equity at a date. Current ratio equals current assets divided by current liabilities.","Current assets ₦90,000, liabilities ₦45,000: current ratio 2:1.",[
"Current assets 120,000 and current liabilities 80,000. Current ratio?|1.5:1|0.67:1|40:1|2:1|120,000 divided by 80,000.",
"Which is usually non-current?|Plant and machinery|Cash at bank|Inventory turnover|Trade payables due next month|Machinery is held for long-term use.",
"Working capital equals?|Current assets less current liabilities|All assets less equity|Revenue minus assets|Net profit plus sales|Measures short-term net resources.",
"Gross margin = gross profit divided by?|Sales revenue|Liabilities|Inventory count|Share capital only|Margin expresses profit relative to sales.",
"Which ratio measures liquidity rather than profitability?|Current ratio|Gross margin|Net profit margin|Return on capital employed|Liquidity relates to short-term obligations."]],
["cash","Cash flow and controls","Profit is not cash. Operating, investing and financing flows differ. Cash controls include reconciliation, segregation of duties and documentation.","Credit sales raise profit and receivables before customers pay.",[
"Purchase machinery for cash: which cash flow category?|Investing outflow|Financing inflow|Operating revenue|No cash movement|Purchase of long-term assets is investing.",
"Cash from a new loan is usually?|Financing inflow|Operating expense|Investing outflow|Depreciation|Borrowing is financing.",
"Which is a non-cash expense?|Depreciation|Cash wages|Cash rent|Bank charges paid|Depreciation allocates asset cost without current cash payment.",
"Why separate payment approval from recording?|Reduce error and misuse|Increase duplicate entries|Remove accountability|Guarantee no fraud ever|Segregation reduces opportunity for abuse.",
"Cash received from ordinary customers is normally?|Operating inflow|Investing outflow|Equity contribution|Non-cash adjustment|Ordinary business receipts are operating flows."]],
["budget","Budgeting and variance analysis","A budget is a quantified plan. Compare actual with budget, identify causes and act. For costs, actual above budget is adverse, other things equal.","Budgeted cost ₦30,000; actual ₦34,000: ₦4,000 adverse.",[
"Budget cost 50,000, actual 44,000. Cost variance?|6,000 favourable|6,000 adverse|94,000 favourable|44,000 adverse|Actual costs are lower than budget.",
"Budgeted sales 100,000; actual 90,000. Revenue variance?|10,000 adverse|10,000 favourable|190,000 adverse|90,000 favourable|Actual revenue is below plan.",
"Which is a purpose of a cash budget?|Forecast liquidity needs|Prove accounting profit equals cash|Remove credit terms|Replace bank reconciliation|Cash budgeting estimates receipts and payments.",
"Which is a flexible budget feature?|Adjust expected costs to actual activity|Ignore output completely|Use only last year's figures|Disallow all variances|Flexing improves comparison.",
"After a material variance is identified, what next?|Investigate causes and appropriate action|Automatically blame one person|Erase actual costs|Replace all budgets with actuals|Variance analysis should understand drivers."]],
["entities","Business forms and appropriation","Sole proprietors, partnerships and companies have different equity structures. Profit appropriation is distinct from operating expenses.","Partnership agreements may specify profit sharing and interest on capital.",[
"A partner's drawings generally reduce?|The partner's capital or current account balance|Sales directly|Trade creditor balance always|Gross purchases|Drawings are distributions to owners.",
"Which is an equity account in a company?|Share capital|Tax payable|Bank overdraft|Customer deposit liability|Issued share capital represents ownership funds.",
"Profit ₦60,000 shared 2:1. Larger share?|₦40,000|₦20,000|₦30,000|₦60,000|Two of three ratio parts.",
"Which is a reason for separate business records?|Distinguish business and owners' transactions|Make personal purchases sales|Avoid all evidence|Ignore liabilities|The entity concept separates the accounting records.",
"Retained earnings represent?|Accumulated profit retained after distributions and adjustments|All cash in bank|Loan balance|Total annual sales|Retained earnings are an equity component."]],
],
commerce:[
["trade","Commerce, trade and aids to trade","Commerce covers exchange and supporting activities. Trade may be domestic or international; auxiliaries include transport, banking, insurance and advertising.","A retailer sells goods to consumers while a wholesaler supplies retailers.",[
"Which is an aid to trade?|Transport|Photosynthesis|Mitosis|Crop germination|Transport moves goods between producers and buyers.",
"Buying and selling within a country is?|Home trade|Foreign trade|Re-export by definition|Barter only|Home trade occurs within national borders.",
"Who typically sells in bulk to retailers?|Wholesaler|Final consumer|Customs officer|Auditor|Wholesalers aggregate supply.",
"Which is retail trade?|Shop selling single items to consumers|Factory producing parts only|Bank examining loans|Government collecting duty|Retailers sell to end users.",
"A benefit of warehousing is?|Storage until goods are needed|Making all goods free|Eliminating demand|Guaranteeing no damage|Warehousing bridges production and demand."]],
["business","Business organisation and ownership","Sole traders, partnerships, companies and cooperatives differ in ownership, liability, financing and governance. Choose based on scale, risk and objectives.","A cooperative is owned by members who share benefits according to its rules.",[
"Which business is owned by one individual?|Sole proprietorship|Public limited company necessarily|Partnership of three|Cooperative|A sole proprietor is an individual business owner.",
"Limited liability generally limits owners' personal exposure to?|Amount invested or agreed liability, subject to law|Unlimited company debts automatically|Company turnover|All taxes nationwide|Company ownership can limit ordinary shareholder liability.",
"Partnership agreement commonly specifies?|Profit sharing and responsibilities|All national tax rates|Weather forecasts|Consumer age for all products|The agreement governs partners' relations.",
"Which organisation emphasises members' shared interests?|Cooperative|Sole trader only|Customs authority|Stock exchange index|Cooperatives are member-owned.",
"Which is a potential advantage of a company?|Access to a broader capital base|No compliance duties|Guaranteed profit|No governance requirements|Shares and other finance can support growth."]],
["marketing","Marketing, consumers and distribution","Marketing combines product, price, place and promotion. Segmentation recognises different customer needs; ethical promotion avoids misleading claims.","A producer may use online distribution to reach consumers directly.",[
"Which marketing element concerns how buyers receive goods?|Place|Price only|Profit|Payroll|Place includes channels and distribution.",
"Dividing customers into groups by shared needs is?|Segmentation|Depreciation|Diversion of capital|Liquidation|Segmentation supports relevant offers.",
"Which is a promotional activity?|Advertising|Stocktaking alone|Loan amortisation|Bank reconciliation|Advertising communicates offers to customers.",
"Which is an ethical sales practice?|Accurate information about price and terms|Hiding mandatory fees|False product claims|Inventing reviews|Transparent terms help informed decisions.",
"A direct distribution channel means?|Producer sells to customer without intermediaries|Only wholesalers sell|Every sale crosses borders|Never digital|Direct channels remove intermediaries."]],
["transport","Transport, communication and warehousing","Compare transport modes by speed, cost, reliability, capacity and goods' characteristics. Communication supports coordination; storage supports availability.","Perishable goods may need temperature-controlled transport and storage.",[
"For urgent lightweight international cargo, which may be fastest?|Air transport|Slow canal barge|Walking|Rail in every case|Air transport is often fast over long distances.",
"Which mode is suitable for large bulk overseas cargo?|Sea freight|Foot courier|Motorbike only|Telephone|Ships have high bulk capacity.",
"Which document records goods dispatched?|Delivery note|Payroll register|Voting form|Exam certificate|Delivery notes list dispatched items.",
"Which warehouse stock practice reduces age-related spoilage?|Use oldest appropriate stock first|Always use newest stock first|Ignore dates|Mix damaged goods with saleable stock|Stock rotation reduces ageing stock.",
"Why track shipments?|Monitor location and delivery status|Ensure no cost exists|Change currency automatically|Eliminate documents|Tracking improves coordination."]],
["banking","Money, banking and credit","Financial intermediaries accept deposits, lend, facilitate payment and provide other services. Credit creates repayment obligations and costs.","A bank transfer moves funds between accounts; reconcile it with invoices.",[
"Which bank facility can meet short-term cash needs within a limit?|Overdraft|Certificate of birth|Warehouse receipt only|Export duty|Overdrafts allow authorised negative balances subject to terms.",
"Interest on a loan is generally?|Cost of borrowing|Tax on all purchases|Goods inventory|Owner drawings|Loan interest compensates lender.",
"Which is a common electronic payment method?|Bank transfer|Stocktaking|Depreciation|Paper filing|A transfer moves funds between accounts.",
"Before taking credit, compare what?|Interest, fees and repayment terms|Only advertisement colour|Number of bank branches alone|All prices excluding costs|Total cost and terms matter.",
"A cheque is generally an instruction to?|A bank to pay a specified amount|A shop to manufacture goods|A judge to hear a case|An examiner to award a grade|A cheque instructs payment from account."]],
["insurance","Insurance and risk management","Insurance transfers specified risks in exchange for a premium. Policies define covered events, limits, exclusions and excesses.","Goods-in-transit insurance can cover specified loss or damage during transport.",[
"Payment for insurance cover is called?|Premium|Dividend|Capital gain|Rent arrear|Premium is the price of cover.",
"What is an insurance excess?|Amount policyholder bears on covered claim|Total premium refunded always|All company profit|Unlimited indemnity|Excess is the agreed retained portion.",
"Indemnity generally seeks to?|Restore insured financial position within policy terms|Create automatic profit from losses|Cover every imaginable event|Cancel every obligation|Indemnity compensates specified loss.",
"Which risk control complements insurance?|Preventive inspections|Ignoring hazards|Hiding defects|Destroying records|Prevention reduces frequency and severity of loss.",
"Why read exclusions?|Identify events the policy does not cover|Make policy limitless|Set government tax|Guarantee every claim|Exclusions limit coverage."]],
["international","International trade documents","Imports and exports involve goods crossing borders. Documentation may include commercial invoices, packing lists, shipping documents and customs declarations.","A bill of lading can evidence receipt of cargo for shipment and carriage terms.",[
"Goods sold from one country to another are called?|Exports for seller country|Imports for seller always|Retail wages|Local stock only|Exports leave seller's country.",
"A commercial invoice records primarily?|Goods, prices and transaction details|Citizenship status|Only ship speed|All employees' wages|Invoices substantiate sale and valuation.",
"Which is an import tariff?|Tax on imported goods|Customer deposit|Employee pension|Local shop discount|A tariff charges imports.",
"Which indicates contents of shipping packages?|Packing list|Exam timetable|Bank statement only|Board resolution alone|Packing lists identify package contents.",
"Exchange rate changes can affect?|Domestic currency value of overseas transactions|Number of oceans|Nationality of all customers|Weather only|Currency conversion affects costs and receipts."]],
["finance","Business finance and record keeping","Business finance funds assets and working capital. Distinguish loans, owner's capital and retained earnings; cashflow management supports solvency.","A profitable business may still face cash pressure if customers pay slowly.",[
"Owner's funds introduced are called?|Capital|Trade credit only|Sales return|Insurance claim|Capital is the owner's contribution.",
"Trade credit allows a buyer to?|Pay a supplier later under agreed terms|Avoid all payment permanently|Receive a free loan from government always|Issue currency|Trade credit defers supplier payment.",
"Which record helps monitor customers owing money?|Receivables ledger|Inventory barcode alone|Weather report|Transport map|Receivables records track unpaid amounts.",
"Why prepare a cashflow forecast?|Anticipate shortages and funding needs|Guarantee every sale|Set all market prices|Eliminate payment delays|Forecasting shows expected cash timing.",
"Which financing source avoids new external debt?|Retained earnings|Bank loan|Overdraft|Hire purchase obligation|Profits retained can finance the business."]],
["consumer","Consumer protection and business ethics","Consumers need safety, accurate information, fair contract terms and complaint channels. Business responsibilities include honest dealing and data minimisation.","A transparent seller shows the total charge and applicable refund terms before checkout.",[
"Which protects informed consumer choice?|Accurate total price disclosure|Hidden mandatory fees|False scarcity claims|Misleading testimonials|Disclosure allows comparison.",
"When goods are faulty, what is a sensible first step?|Contact seller with evidence and request remedy|Destroy all receipts|Publish private data|Ignore safety issues|Evidence supports resolution under relevant law.",
"Which practice respects customer privacy?|Collect only necessary information|Post payment details publicly|Ask for unrelated secrets|Reuse data without basis|Data minimisation reduces privacy risk.",
"A conflict of interest should generally be?|Disclosed and managed|Hidden to influence decisions|Treated as proof of guilt always|Ignored|Transparency helps manage conflicts.",
"Which evidence helps resolve a sale dispute?|Receipt and agreed terms|Rumour only|Undated gossip|An unrelated advert|Transaction records clarify arrangements."]],
["enterprise","Entrepreneurship and business operations","Identify customer problems, test demand, estimate unit economics and maintain records. Growth should be supported by reliable processes and controls.","Selling price 500, variable cost 300: contribution 200 per unit toward fixed costs and profit.",[
"What is contribution per unit if price=500 and variable cost=300?|200|800|300|500|Price less variable cost.",
"Fixed costs 20,000, contribution 200 per unit. Break-even units?|100|10|4,000|200|Fixed costs divided by unit contribution.",
"Which tests demand before large investment?|Small realistic customer pilot|Ignoring customer feedback|Buying all equipment first|Guaranteeing sales|A pilot generates evidence at limited risk.",
"Which measure indicates delivery reliability?|Share of orders delivered on time|Website colour|Number of office chairs|Weather forecasts only|On-time rate measures fulfilment.",
"Which practice helps support growth?|Document processes and monitor costs|Hide stock differences|Ignore complaints|Remove bookkeeping|Reliable operations underpin sustainable growth."]],
],
geography:[
["maps","Maps, scale and direction","Read symbols, grid references and contours. Map scale relates map distances to ground distances; north reference enables bearings.","At 1:50,000, one centimetre represents 500 metres.",[
"Scale 1:50,000. Four cm on map represent?|2 km|200 m|20 km|4 km|4×50,000 cm = 2 km.",
"Contour lines close together usually show?|Steep slope|Flat plain|Ocean depth only|Road boundary|Closely spaced contours indicate rapid height change.",
"A bearing of 90° from north points?|East|West|South|Northwest|Bearings measured clockwise from north.",
"What does a map legend explain?|Symbols and colours|Only dates|Only prices|Population growth rate always|A legend identifies symbol meanings.",
"Which coordinate is measured east or west of Greenwich?|Longitude|Latitude|Altitude|Scale|Longitude indicates angular distance from prime meridian."]],
["earth","Earth structure and plate tectonics","Earth's crust and uppermost mantle form tectonic plates. Plate interactions help explain earthquakes, volcanoes and mountain formation.","Convergent plate margins may involve subduction or continental collision.",[
"Which is Earth's outer solid layer in common terminology?|Crust|Outer core|Inner core|Asthenosphere only|The crust is outermost solid compositional layer.",
"Where do many earthquakes occur?|Plate boundaries|Only at poles|Only on rivers|Nowhere on land|Movement concentrates stress near boundaries.",
"Oceanic crust descending below another plate is called?|Subduction|Deposition|Deforestation|Evaporation|Subduction returns lithosphere into mantle.",
"Which process forms many fold mountains?|Continental collision and compression|Only coastal erosion|Urbanisation|Condensation|Compression folds and uplifts rock.",
"Which rock forms from cooling magma or lava?|Igneous|Sedimentary only|Metamorphic only|Organic soil|Solidification produces igneous rock."]],
["weather","Weather, climate and atmosphere","Weather is short-term atmospheric condition; climate describes long-term patterns. Instruments measure temperature, pressure, wind and rainfall.","A rain gauge measures precipitation depth over a defined period.",[
"Which instrument measures air pressure?|Barometer|Hygrometer|Rain gauge|Anemometer|A barometer measures atmospheric pressure.",
"Which instrument measures wind speed?|Anemometer|Thermometer|Barometer|Compass|Anemometers measure speed.",
"Climate describes?|Long-term patterns of weather|Only today's rainfall|Only local traffic|One hour's temperature|Climate summarises conditions over long periods.",
"Condensation occurs when water vapour becomes?|Liquid water|Rock|Carbon dioxide|Salt|Cooling can lead to condensation.",
"Which factor can affect local temperature?|Altitude|Only political boundaries|Number of schools alone|Currency exchange|Higher elevation often has cooler temperatures."]],
["rivers","Rivers, erosion and coasts","Rivers erode, transport and deposit sediments. Fluvial landforms depend on gradient, discharge and sediment. Coastal waves shape shorelines.","A meander erodes the outside bend and deposits sediment on the inner bend.",[
"Which process removes material from river bed and banks?|Erosion|Evaporation only|Condensation|Respiration|River energy can wear away material.",
"Which landform may form when a meander is cut off?|Oxbow lake|Sand dune only|Glacier cirque|Volcanic cone|A cut-off bend becomes isolated.",
"A river deposits more sediment when its carrying capacity?|Falls|Always doubles|Disappears with no sediment|Remains maximal|Lower energy reduces transport capacity.",
"Which coastal landform can result from deposition?|Spit|Sea cliff only|Wave-cut notch only|Cave only|Longshore transport can build a spit.",
"What is a drainage basin?|Area drained by a river and tributaries|Only the river mouth|Only deep groundwater|A single offshore island always|The basin is the contributing catchment."]],
["vegetation","Ecosystems, soils and vegetation","Climate, parent material, organisms, relief and time shape soils. Natural vegetation reflects climate and ecological processes.","Tropical rainforest has high moisture and typically complex layered vegetation.",[
"Which biome is associated with seasonal grasses and scattered trees?|Savanna|Tundra|Temperate conifer forest only|Polar desert|Savannas have grasses with varying tree cover.",
"Humus is mainly?|Decomposed organic material in soil|Fresh igneous rock|Dissolved ocean salt|Metal ore|Humus comes from organic decay.",
"Which practice can reduce soil erosion?|Maintaining vegetation cover|Removing all roots|Leaving slopes bare|Overgrazing|Roots stabilise soil and cover reduces runoff.",
"Which influences soil development?|Parent rock and climate|Currency type|Road signs|Political party only|Soils develop through weathering and biological processes.",
"Why is biodiversity significant?|Supports ecosystem processes and resilience|Makes every species identical|Eliminates all competition|Prevents any natural change|Diversity supports ecological functions."]],
["population","Population and settlement","Population distribution varies with resources, accessibility and history. Growth reflects births, deaths and migration; settlement patterns vary.","Population density 100,000 people / 200 km² = 500 people/km².",[
"Population 60,000 and area 120 km². Density?|500/km²|50/km²|720/km²|200/km²|60,000 divided by 120.",
"Natural population increase equals births minus?|Deaths|Immigration|All migration|Urban jobs|Natural change excludes migration.",
"Movement from rural areas to cities is?|Rural–urban migration|International trade|Seasonal rainfall|Plate migration|It is a change of residence toward cities.",
"Which is a pull factor for migration?|Employment opportunity at destination|War at origin|Crop failure at origin|Flooding at origin|A pull factor attracts migrants.",
"Which challenge can rapid urban growth create?|Pressure on housing and infrastructure|Automatic universal housing|No transport congestion ever|Zero demand for services|Service supply may lag growth."]],
["resources","Economic geography and resources","Primary activities extract resources; secondary activities process them; tertiary activities provide services. Location decisions reflect transport, markets, labour and inputs.","A processing plant may locate near bulky raw materials to reduce transport costs.",[
"Which is primary sector activity?|Fishing|Banking|Retail sale|Car assembly|Fishing extracts natural resources.",
"Which is secondary sector activity?|Textile manufacturing|Teaching|Retail banking|Farming|Manufacturing transforms inputs.",
"A renewable resource is one that?|Can replenish naturally on relevant timescales when managed|Exists without limit regardless of use|Never changes|Always non-biological|Renewability depends on replenishment and use.",
"Which is a factor in industrial location?|Access to labour and markets|Only the factory name|The owner birthday|Exam grades|Location affects production/distribution costs.",
"Which can negatively affect resource sustainability?|Overextraction beyond regeneration|Efficient reuse|Monitoring stocks|Habitat restoration|Extraction exceeding replenishment depletes resources."]],
["nigeria","Nigeria and West African regional geography","Study physical regions, climate, population, agriculture, transport and economic activities; regional differences influence livelihoods.","Coastal Nigeria is generally wetter than much of the far north, although local and seasonal variation matters.",[
"Which river joins the Niger at Lokoja?|Benue|Senegal|Volta|Gambia|The Niger and Benue meet at Lokoja.",
"Which major vegetation zone is common across much of northern Nigeria?|Savanna|Tundra|Mediterranean scrub only|Ice cap|Savanna dominates much of the north.",
"Niger Delta lies chiefly in which part of Nigeria?|South|Far northeast|Northwest|Central plateau only|The delta reaches Gulf of Guinea in southern Nigeria.",
"Which coastal feature can influence delta settlements?|Flooding and waterlogged soils|Permanent glacier cover|High alpine snow|No water transport|Delta hydrology affects access and settlement.",
"Why can regional rainfall differences affect farming?|Crop suitability and growing seasons vary|Every crop requires identical water|Rainfall has no influence|All soil is identical|Water availability shapes agricultural conditions."]],
["environment","Environmental challenges and planning","Human activity and natural processes affect environments. Distinguish hazard, exposure and vulnerability. Mitigation and adaptation have different goals.","Flood zoning can reduce new exposure while drainage improvements reduce risk.",[
"Which action reduces greenhouse gas emissions?|Energy efficiency|Increasing avoidable fossil fuel use|Waste burning always|Removing all vegetation|Using less energy can lower emissions.",
"Which is adaptation to flood risk?|Elevating vulnerable infrastructure|Increasing development in floodways without safeguards|Removing drainage|Ignoring forecasts|Adaptation reduces exposure or vulnerability.",
"Land degradation in drylands is termed?|Desertification|Urbanisation always|Ocean acidification|Glaciation|Desertification affects dryland productivity.",
"Which reduces waste at source?|Reusable packaging|Producing more unnecessary packaging|Dumping in streams|Mixing hazardous waste|Reuse can prevent disposal waste.",
"Why assess environmental impact before a project?|Identify impacts and mitigation options|Guarantee approval|Avoid all consultation|Remove records|Assessment supports informed planning."]],
["data","Fieldwork and geographical evidence","Choose appropriate samples, observations and instruments; represent data on graphs and maps; discuss reliability and limitations.","A transect samples conditions along a line; repeated measurements can improve reliability.",[
"Which survey approach samples at regular intervals?|Systematic sampling|Convenience only|Random names without data|Census always|Systematic sampling follows an interval.",
"Which graph is useful for change over time?|Line graph|Pie chart always|Compass rose|Map legend only|A line graph displays trends.",
"A choropleth map represents data by?|Shading areas according to values|Drawing only road junctions|Showing only individual points|Listing all interview names|Area shading encodes quantities.",
"Why repeat field measurements?|Assess consistency and reduce random error effect|Guarantee every reading exact|Remove all bias automatically|Avoid recording|Replicates allow reliability checks.",
"Which is a limitation of interviewing only one convenient location?|Selection bias|Guaranteed representative sample|Perfect national coverage|Zero uncertainty|Convenience sampling may not represent population."]],
],
literature:[
["genres","Literary genres and forms","Distinguish prose, poetry and drama; genres employ conventions but can overlap. Analyse choices in context rather than simply label devices.","A play may use stage directions while a novel may use chapters and narrative voice.",[
"Which genre is intended principally for dramatic performance?|Drama|Dictionary|Report|Inventory|Drama uses action and dialogue for performance.",
"Which is commonly arranged in verse lines and stanzas?|Poetry|Financial statement|Prose novel always|Research abstract|Verse structure is common in poetry.",
"A novel is usually an extended form of?|Prose fiction|Stage directions only|Single lyric line|Legal statute|Novels narrate extended fictional stories.",
"A tragedy often explores?|Serious conflict and suffering|Only lists of prices|Always happy endings|Mathematical proof|Tragedy centres serious actions and consequences.",
"A short story typically differs from a novel in?|Concentration and length|No characters possible|No conflict allowed|Only rhyme|Short fiction often focuses on fewer events."]],
["plot","Plot, conflict and structure","Plot organises events and causality. Exposition introduces context; conflict develops; a climax is a decisive high point; resolution addresses consequences.","A delayed explanation of a missing letter can create suspense before a turning point.",[
"Which term means the central struggle in a story?|Conflict|Metre|Rhyme|Stage prop|Conflict drives action.",
"The exposition usually introduces?|Characters and situation|Only final outcome|All future answers|Rhyme scheme only|Exposition establishes context.",
"An earlier event inserted into present narration is a?|Flashback|Foreshadowing|Pun|Alliteration|Flashback presents earlier events.",
"A hint at a later event is?|Foreshadowing|Flashback always|Monologue only|Couplet|Foreshadowing anticipates later developments.",
"The climax is usually?|A decisive point of heightened conflict|Only a chapter number|A genre label|Opening punctuation|Climax marks a turning point."]],
["character","Characterisation and relationships","Writers reveal characters through speech, behaviour, description and others' perceptions. Distinguish dynamic change from complexity.","A character who initially hides a mistake but later admits it may show development.",[
"Which is indirect characterisation?|Revealing personality through actions|Stating age directly|Naming author|Listing chapters|Readers infer traits from behaviour.",
"A character who changes meaningfully is?|Dynamic|Static by definition|Setting|Narrator always|A dynamic character develops.",
"The protagonist is usually?|Central character|Every antagonist|Author in every case|Stage lighting|The protagonist is central to action.",
"An antagonist commonly functions as?|Opposing force to protagonist|Always a narrator|A rhyme scheme|A publication date|Opposition creates conflict.",
"Which provides strongest evidence of character motive?|Relevant dialogue and actions in context|Author's photograph alone|Book cover colour|Number of pages alone|Textual evidence supports interpretation."]],
["voice","Narrative voice and point of view","First-person narrators use 'I'; third-person narrators may be limited or omniscient. Reliability depends on evidence and perspective.","A narrator who cannot see other characters' thoughts may provide a limited perspective.",[
"'I watched the rain fall.' Which point of view?|First person|Second person|Third-person omniscient|Stage direction only|The narrator speaks as I.",
"An omniscient narrator commonly knows?|Thoughts of multiple characters|Only one character's spoken words|No events|Only title|Omniscient narration may access many perspectives.",
"Unreliable narration invites readers to?|Question the narrator's account|Accept every claim automatically|Ignore contradictions|Avoid interpretation|Contradictions may undermine trust.",
"Which is second-person address?|You open the door.|She opened the door.|I opened the door.|They opened the door.|The addressee is 'you'.",
"Why distinguish narrator and author?|A fictional voice need not represent the author|They are identical in every work|Authors never create characters|Narrators always write textbooks|Narrative roles are constructed."]],
["theme","Theme, setting and symbolism","Theme is an underlying idea explored through textual detail. Setting concerns time and place; symbols carry meanings beyond the literal.","A repeatedly locked gate may symbolise exclusion when that interpretation is supported by the story.",[
"Which best describes a theme?|A central idea explored in a work|Only its first sentence|A page number|The binding material|Themes develop through patterns and events.",
"Setting concerns?|Time and place of events|Only the protagonist's age|The rhyme scheme alone|Publisher location always|Setting situates action.",
"A symbol is?|An object or image suggesting further meaning|Every literal statement|A spelling error|A chapter count|Symbols convey associations beyond literal meaning.",
"To support a theme claim, use?|Relevant textual evidence and explanation|Personal opinion alone|Cover artwork only|Unrelated biography|Analysis connects evidence to interpretation.",
"Social setting may help explain?|Norms and pressures affecting characters|All grammar rules|Only text length|The printing cost|Social context shapes action."]],
["poetry","Poetic language and imagery","Analyse imagery, sound, rhythm and structure. Figurative language can create meaning and tone; identify effect in context.","'The city was a restless sea' directly compares city to sea through metaphor.",[
"Which direct comparison omits like or as?|Metaphor|Simile|Rhyme|Stanza|Metaphor identifies one thing with another figuratively.",
"'The wind whispered' is an example of?|Personification|Antonym|Enjambment always|Metre only|A human-like action is given to wind.",
"Repetition of initial consonant sounds is?|Alliteration|Assonance only|Onomatopoeia always|Irony|Consonant sounds repeat at beginnings.",
"Continuation of a sentence across a verse line is?|Enjambment|End-stop|Flashback|Dialogue|Syntax continues beyond the line break.",
"Which term describes a group of lines in a poem?|Stanza|Act|Chapter always|Footnote|Stanzas group verse lines."]],
["drama","Drama, dialogue and performance","Drama uses dialogue, stage directions, spectacle, action and dramatic irony. Analyse how performance choices shape audience understanding.","A pause before a response may suggest hesitation or tension.",[
"What do stage directions commonly indicate?|Movement, setting or performance cues|Only examination grades|Author's salary|All future interpretations|Directions guide production.",
"Speech by one character at length is commonly a?|Monologue|Couplet|Chorus always|Simile|Monologues are extended individual speeches.",
"A soliloquy often reveals?|A character's private thoughts|Only costume colour|Stage rent|A narrator's bibliography|The character voices inner thought.",
"When audience knows what a character does not, this can be?|Dramatic irony|Alliteration|Assonance|Metre|Knowledge disparity creates irony.",
"Which division is often used for plays?|Acts and scenes|Ledger and journal|Stanzas exclusively|Paragraphs only|Plays organise action into scenes and acts."]],
["tone","Tone, mood, irony and satire","Tone is the attitude expressed by voice; mood is the atmosphere experienced by readers. Satire critiques through ridicule, irony or exaggeration.","Calling a three-hour delay 'remarkably prompt' can be verbal irony in context.",[
"Tone describes mainly?|Speaker's attitude|Number of syllables|Page margins|Setting always|Tone emerges from lexical and stylistic choices.",
"Mood refers mainly to?|Atmosphere experienced by reader|Every factual event|Author's address|Book price|Mood concerns atmosphere.",
"Satire typically seeks to?|Critique folly or wrongdoing using humour or irony|Provide a scientific equation only|Eliminate characters|Avoid social criticism|Satire exposes perceived faults.",
"Verbal irony often involves?|Words suggesting the opposite of literal meaning|Exact literal description always|No speaker|Only repeated vowels|Meaning differs from literal wording.",
"Which most helps identify tone?|Diction and context|Book weight|Page size only|Chapter count|Word choice and context indicate attitude."]],
["unseen","Unseen passage and close reading","Read the whole passage, identify form and situation, make a claim supported by concise evidence, and explain its effect.","Original text: 'The bell rang. Mira remained seated, fingers tight around the unopened letter.' Her action creates tension and invites inference.",[
"In the example, what most directly suggests tension?|Fingers tight around the unopened letter|The name Mira alone|The bell's material|The number of words|Physical detail suggests nervousness.",
"'The market awoke before dawn.' Which device?|Personification|A footnote|A hyperlinked citation|An aside always|The market is presented as waking.",
"Which question encourages analysis rather than summary?|How does the repeated image shape meaning?|What is the first character's name?|How many pages are there?|What colour is the cover?|Analysis considers the effect of craft.",
"Which is the best evidence for a claim about mood?|Specific descriptive words from passage|A reader's unrelated memory|A generic genre label|Publisher's address|Evidence must connect to the passage.",
"What should an interpretation acknowledge?|Plausible alternatives when supported|Every reading is equally evidenced|No evidence needed|Only one literal meaning exists|Text can support multiple defensible readings."]],
["essay","Essay technique and critical argument","Construct a clear thesis, develop paragraphs with evidence and interpretation, compare alternatives and conclude consistently.","A paragraph analysing a character can connect a specific choice to a broader theme.",[
"Which is an effective thesis?|A focused, defensible interpretive claim|A plot list only|A question with no argument always|A title repeated five times|A thesis guides analysis.",
"After textual evidence, a paragraph should?|Explain its relevance to the claim|Stop without analysis|Copy unrelated passages|Repeat question only|Explanation links evidence and argument.",
"A comparison should organise discussion around?|Meaningful similarities and differences|Only page counts|Book prices|Alphabetical character names only|Comparison needs shared criteria.",
"Why use brief quotations selectively?|Support specific analytical claims|Replace all explanation|Pretend quotations are one's own|Fill space|Well-chosen evidence strengthens analysis.",
"What should a conclusion do?|Synthesize the argument in light of evidence|Introduce unrelated major evidence|Copy opening blindly|Claim all interpretations false|Conclusions consolidate findings."]],
],
};
export const ADDITIONAL_SUBJECTS=Object.keys(data) as AdditionalSubject[];
export function isAdditionalSubject(s:SchoolSubject):s is AdditionalSubject{return ADDITIONAL_SUBJECTS.some(x=>x===s);}
export function extensionModules(subject:AdditionalSubject):StudyModule[]{
 return data[subject].map(([id,title,method,example,rows],moduleIndex)=>({
  id:subject+"-"+id,title,method,example,questions:rows.map((row,i)=>{
   const [prompt,correct,...rest]=row.split("|");
   const choices=[correct,...rest.slice(0,3)],shift=(moduleIndex+i)%4;
   return {id:subject+"-"+id+"-"+(i+1),prompt,options:choices.map((_,n)=>({id:String(n),text:choices[(n+shift)%4]})),correctId:String((4-shift)%4),explanation:rest[3]};
  })
 }));
}
