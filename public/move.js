(() => {
  const link = document.getElementById("go");
  let url = new URL(link.href), current = new URL(location.href);
  if (url.origin !== current.origin || url.pathname === current.pathname) return;
  const q = current.searchParams;
  let handled=false;
  // Older directory cards used the workshop index for the whole class.
  // Keep links into named sections of that index usable in the archive.
  const workshopIndex = /^\/(?:zh\/)?teaching\/modeling-workshop\/(?:index\.html)?$/;
  const oldSections = ["course-links","learning-map","prerequisites","workshop-index-notes"];
  if (workshopIndex.test(current.pathname) && oldSections.includes(current.hash.slice(1))) {
    url.pathname = "/modeling-class/legacy" + current.pathname.replace(/index\.html$/,"");
  }
  if(/^\/(?:zh\/)?teaching\/(?:index\.html)?$/.test(current.pathname)){
    const lang=current.pathname.startsWith("/zh/")?"/zh":"";
    const hash=current.hash.slice(1), audience=q.get("audience");
    const host=lang+"/teaching/", junior="/junior-math"+host+"classroom-packs/";
    const olympiad="/math-olympiad"+host+"macau-school-math-competition/";
    const studio="/junior-math/math-studio/?lang="+(lang?"zh-Hant":"en");
    const anchors={
      "modeling-workshop":"/modeling-class/","modeling":"/modeling-class/","modelling":"/modeling-class/",
      "mathematics-learning-space":host+"math/","math-system":host+"math/",
      "school-mathematics-competitions":olympiad,"teaching-classroom-heading":junior,
      "lower-core-curriculum":junior+"curriculum/lower/","guided-practice-pilot":junior,
      "upper-core-curriculum":junior+"curriculum/","angle-bisector":studio+"#g8/bisector-property",
      "math-studio":studio,"senior-math":"/senior-math"+host+"senior-math/",
      "jae-math":"/jae-math"+host+"senior-math/studios/jae/",
      "math-inquiry-lab":"/senior-math/math-labs/inquiry/?lang="+(lang?"zh-Hant":"en"),
      "selah":"/selah"+host+"selah/","macau-competition-films":olympiad+"films/",
      "macau-competition-senior-videos":olympiad+"2025-2026-senior/",
      "macau-competition":olympiad,"lecture-library":"/modeling-class/legacy"+host+"mathematical-modeling-lecture-programme/"
    };
    for(const season of ["2022-2023","2023-2024","2024-2025","2025-2026"])anchors["macau-competition-senior-videos-"+season]=olympiad+season+"-senior/";
    for(const name of ["beginner-pathway","python-labs","competition-pathway","model-laboratory","frontier-model-studio","ventilation-case-clinic","student-research-studio","instructor-resources"])anchors[name]="/modeling-class/legacy"+host+name+"/";
    for(const name of ["research-inquiry-studio","melt-pond-topology-lab","quantum-repeater-lab"])anchors[name]="/research-blog"+host+name+"/";
    const groups={junior:"/junior-math"+lang+"/",senior:"/senior-math"+lang+"/",modeling:"/modeling-class/",modelling:"/modeling-class/",teacher:"/modeling-class/legacy"+host+"instructor-resources/"};
    if(Object.hasOwn(anchors,hash)){url=new URL(anchors[hash],current);handled=true}
    else if(Object.hasOwn(groups,audience)){url=new URL(groups[audience],current);handled=true}
    else if(["teaching-audience-heading","teaching-resources","curriculum","teaching-resource-heading"].includes(hash)){url.hash="teaching";handled=true}
  }
  if (/^\/(?:zh\/)?teaching\/senior-math\/question-bank\//.test(current.pathname) && q.get("source")==="official") {
    url.pathname="/jae-math/"+(current.pathname.startsWith("/zh/")?"zh/":"")+"teaching/senior-math/question-bank/";
  }
  if (current.pathname.replace(/index\.html$/, "") === "/math-studio/") {
    const table={"lab:bisector-property":"junior-math","lesson:rational":"junior-math","lesson:operations":"junior-math","lesson:expressions":"junior-math","lesson:polynomial-add":"junior-math","lesson:linear-equation":"junior-math","lesson:geometry":"junior-math","lesson:parallel":"junior-math","lesson:real":"junior-math","lesson:coordinates":"junior-math","lesson:systems":"junior-math","lesson:inequality":"junior-math","lesson:data-collection":"junior-math","lesson:triangles":"junior-math","lesson:congruence":"junior-math","lesson:symmetry":"junior-math","lesson:multiply":"junior-math","lesson:factor":"junior-math","lesson:fractions":"junior-math","lesson:radicals":"junior-math","lesson:pythagoras":"junior-math","lesson:quadrilaterals":"junior-math","lesson:function-intro":"junior-math","lesson:linear-function":"junior-math","lesson:statistics":"junior-math","lesson:sets":"senior-math","lesson:logic":"senior-math","lesson:quadratic-inequality":"senior-math","lesson:polynomial-division":"senior-math","lesson:function-properties":"senior-math","lesson:exponential":"senior-math","lesson:trigonometry":"senior-math","lesson:vectors":"senior-math","lesson:solve-triangles":"senior-math","lesson:solid":"senior-math","lesson:variation":"senior-math","lesson:polynomial-gcd":"senior-math","lesson:partial-fractions":"senior-math","lesson:space-relations":"senior-math","lab:number":"junior-math","lab:powers":"junior-math","lab:matches":"junior-math","lab:magic":"junior-math","lab:balance":"junior-math","lab:angles":"junior-math","lab:parallels":"junior-math","lab:roots":"junior-math","lab:routes":"junior-math","lab:tickets":"junior-math","lab:tariffs":"junior-math","lab:sampling":"junior-math","lab:linear":"junior-math","lab:pythagoras":"junior-math","lab:triangle":"junior-math","lab:area":"junior-math","lab:outlier":"junior-math","lab:exponential":"senior-math","lab:trig":"senior-math","lab:sets":"senior-math","lab:quadratic":"senior-math"};
    const grade=q.get("grade") || "";
    const senior = /^g1[012]$/.test(grade) || (!/^g[789]$/.test(grade) &&
      ["lesson","lab"].some(key=>table[key+":"+q.get(key)] === "senior-math"));
    if (senior) url.pathname="/senior-math/math-studio/";
  }
  // Only a registered destination can receive parameters. Retain repeated classroom items.
  const accepted = new Set("q a id ids topic type year page archive group groupId grade lang locale view mode filter book chapter section difficulty level skill source status sort tag track lesson activity class lab unit route teacher student practice challenge task problem question questionId paper exam topicId category search query tab model step lessonId path film version part t start end slide slides size limit panel focus from item theme print kind school correction wrong completed corrected title resume embedded".split(" "));
  for (const key of "preset seed method availability case show h k p n paths rx ry included".split(" ")) accepted.add(key);
  for (const key of new Set(q.keys())) {
    if (!accepted.has(key) || ["returnTo","session","code"].includes(key)) continue;
    url.searchParams.delete(key);
    for (const v of q.getAll(key)) url.searchParams.append(key,v);
  }
  if (current.hash && !handled) url.hash = current.hash;
  link.href = url.href;
  location.replace(url.href);
})();
