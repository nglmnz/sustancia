/* Sustancia · demos pedagógicas v2.1. Todos los datos son ficticios. */
(function () {
  "use strict";
  function initSplash() {
    var overlay = document.getElementById("intro-splash");
    var video = document.getElementById("intro-video");
    var skip = document.getElementById("btn-saltar-intro");
    if (!overlay || !video || !skip) return;
    // Quarto's glass panel creates a containing block for fixed descendants.
    // Keep the splash directly under body so its bounds are the viewport.
    document.body.appendChild(overlay);
    var finished = false;
    var fallback;
    var previousFocus = document.activeElement;
    var background = [];
    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function close() {
      if (finished) return;
      finished = true;
      clearTimeout(fallback);
      video.pause();
      overlay.classList.add("s3-splash-out");
      overlay.setAttribute("aria-hidden", "true");
      document.body.classList.remove("s3-intro-lock");
      document.documentElement.classList.remove("s3-intro-lock");
      background.forEach(function (element) { element.inert = false; });
      document.removeEventListener("keydown", onKeydown);
      if (overlay.contains(document.activeElement)) {
        var target = previousFocus && previousFocus !== document.body && previousFocus.isConnected
          ? previousFocus : document.getElementById("quarto-document-content");
        if (target) target.focus({preventScroll: true});
      }
      window.setTimeout(function () { overlay.remove(); }, reducedMotion ? 0 : 350);
    }
    function onKeydown(event) {
      if (event.key === "Escape") { event.preventDefault(); close(); }
      // The skip button is the only interactive control in this dialog.
      if (event.key === "Tab") { event.preventDefault(); skip.focus(); }
    }
    skip.addEventListener("click", close);
    video.addEventListener("ended", close);
    video.addEventListener("error", close);
    var source = video.querySelector("source");
    if (source) source.addEventListener("error", close);
    if (reducedMotion) { close(); return; }
    Array.from(document.body.children).forEach(function (element) {
      if (element !== overlay && !element.inert && !/^(SCRIPT|STYLE|LINK)$/.test(element.tagName)) {
        element.inert = true;
        background.push(element);
      }
    });
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.classList.add("s3-intro-ready");
    document.body.classList.add("s3-intro-lock");
    document.documentElement.classList.add("s3-intro-lock");
    document.addEventListener("keydown", onKeydown);
    skip.focus({preventScroll: true});
    // A failed or stalled video must never prevent access to the site.
    var last = -1, stuck = 0;
    function watchdog() {
      if (finished) return;
      if (video.currentTime > last + 0.05) { stuck = 0; last = video.currentTime; }
      else stuck += 1;
      if (stuck >= 6) close();
      else fallback = window.setTimeout(watchdog, 2500);
    }
    fallback = window.setTimeout(watchdog, 2500);
    video.muted = true;
    var attempt = video.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(close);
  }

  var DIMENSIONS = {
    conceptos: {title:"Conceptos estadísticos",summary:"¿Qué sabe sobre variables, medidas, distribuciones, muestreo o probabilidad?",example:"Puede interpretar correctamente la media pero confundirla con la mediana ante valores extremos.",evidence:"Respuestas a ejercicios asociados con cada concepto. El perfil no confunde 'no evaluado' con 'bajo dominio'."},
    operaciones: {title:"Operaciones del laboratorio",summary:"¿Qué puede hacer con lo que sabe: reconocer, describir, calcular, comparar, interpretar, contextualizar, criticar o transferir?",example:"Dos personas calculan bien una proporción, pero solo una sabe explicar qué implica en un contexto sanitario.",evidence:"Ejecuciones y justificaciones observadas en tareas de distintos tipos."},
    profundidad: {title:"Profundidad interpretativa N1–N4",summary:"N1: lectura técnica. N2: interpretación estadística. N3: interpretación sustantiva. N4: examen crítico de supuestos y límites.",example:"Una respuesta N1 identifica el porcentaje; una N3 lo vincula con el fenómeno estudiado.",evidence:"Rúbricas vinculadas a cada actividad. Este eje no sustituye las demás dimensiones."},
    errores: {title:"Errores recurrentes",summary:"Patrones observados que orientan nuevas oportunidades de aprender, no etiquetas permanentes.",example:"Confundir una relación estadística con causalidad; comparar frecuencias sin revisar el denominador.",evidence:"Registro de errores concretos con contexto, frecuencia y eventual corrección."},
    requisitos: {title:"Prerrequisitos conceptuales",summary:"Conocimientos necesarios para abordar otros: interpretar porcentajes requiere comprender proporciones y bases de comparación.",example:"Antes de comparar porcentajes entre regiones, comprobar qué representa cada grupo de referencia.",evidence:"Mapa curricular y desempeños previos; el equipo humano valida las relaciones."},
    trayectoria: {title:"Trayectoria y capacidad de revisión",summary:"Observa cambios entre respuestas iniciales, retroalimentaciones y respuestas revisadas.",example:"El estudiante reconoce un supuesto omitido y reformula su argumento sin recibir una respuesta lista.",evidence:"Secuencias de intentos; una revisión aislada no prueba una habilidad estable ni mide resiliencia."}
  };
  function initDimensions() {
    var root = document.querySelector("[data-s3-dimensions]");
    if (!root) return;
    var panel = root.querySelector("[data-s3-dim-panel]");
    var tabs = Array.from(root.querySelectorAll("[data-s3-dim]"));
    if (!panel || !tabs.length) return;
    function choose(k) {
      var item = DIMENSIONS[k]; if (!item) return;
      tabs.forEach(function (b) {
        var active = b.getAttribute("data-s3-dim") === k;
        b.setAttribute("aria-pressed", String(active));
        b.classList.toggle("s3-selected", active);
      });
      panel.replaceChildren();
      var h = document.createElement("h3"); h.textContent = item.title;
      var p = document.createElement("p"); p.textContent = item.summary;
      var strong = document.createElement("strong"); strong.textContent = isPortuguese ? "Exemplo" : isBasque ? "Adibidea" : (isEnglish ? "Example" : "Ejemplo");
      var example = document.createElement("p"); example.textContent = item.example;
      var ev = document.createElement("p"); ev.className = "s3-dim-evidence"; ev.textContent = (isPortuguese ? "Evidência observável: " : isBasque ? "Beha daitekeen ebidentzia: " : isEnglish ? "Observable evidence: " : "Evidencia observable: ") + item.evidence;
      panel.append(h,p,strong,example,ev);
    }
    tabs.forEach(function (button) { button.addEventListener("click", function () { choose(button.getAttribute("data-s3-dim")); }); });
    choose("conceptos");
  }
  var NAMES = ["Reconocer","Calcular","Comparar","Interpretar","Contextualizar","Criticar","Transferir"];
  var PROFILES = {
    a: {
      name:"Perfil A · cálculo sólido",
      intro:"Destaca en los procedimientos, pero todavía necesita practicar interpretación situada y transferencia.",
      t0:[88,91,67,58,39,33,24],
      t2:[90,91,74,71,64,52,48],
      next:"Probar una actividad que exija contextualizar y transferir; no repetir simplemente otro cálculo."
    },
    b: {
      name:"Perfil B · interpretación sólida",
      intro:"Su razonamiento situado es más fuerte que el cálculo. El próximo desafío podría reforzar procedimientos.",
      t0:[72,43,65,79,82,74,69],
      t2:[78,53,71,81,83,77,72],
      next:"Fortalecer cálculo y comprobación técnica mientras se aprovechan sus habilidades interpretativas."
    }
  };
  function svgNode(tag, attrs, textValue) {
    var el = document.createElementNS("http://www.w3.org/2000/svg",tag);
    Object.keys(attrs||{}).forEach(function(k){ el.setAttribute(k,String(attrs[k])); });
    if (textValue!==undefined) el.textContent = textValue;
    return el;
  }
  function drawRadar(svg,values) {
    svg.replaceChildren();
    var cx=255,cy=199,r=135,n=values.length;
    function point(i,value) {
      var a=-Math.PI/2+2*Math.PI*i/n, rr=r*value/100;
      return [cx+Math.cos(a)*rr,cy+Math.sin(a)*rr];
    }
    [25,50,75,100].forEach(function(level){
      svg.appendChild(svgNode("polygon",{points:values.map(function(_,i){return point(i,level).map(function(v){return v.toFixed(1)}).join(",");}).join(" "),fill:"none",stroke:"#bbc8d5","stroke-width":"1"}));
    });
    values.forEach(function(_,i){
      var end=point(i,100);
      svg.appendChild(svgNode("line",{x1:cx,y1:cy,x2:end[0],y2:end[1],stroke:"#d9dfe8","stroke-width":"1"}));
      var p=point(i,121);
      var a=-Math.PI/2+2*Math.PI*i/n;
      var anchor=Math.cos(a)>.3?"start":Math.cos(a)<-.3?"end":"middle";
      svg.appendChild(svgNode("text",{x:p[0],y:p[1]+4,"text-anchor":anchor,"font-size":"13","font-family":"IBM Plex Sans, sans-serif",fill:"#253452"},NAMES[i]));
    });
    var pts=values.map(function(v,i){return point(i,v).map(function(q){return q.toFixed(1)}).join(",");}).join(" ");
    svg.appendChild(svgNode("polygon",{points:pts,fill:"rgba(45,127,139,.23)",stroke:"#1f7180","stroke-width":"3","stroke-linejoin":"round"}));
    values.forEach(function(v,i){ var p=point(i,v);svg.appendChild(svgNode("circle",{cx:p[0],cy:p[1],r:4.5,fill:"#1f7180",stroke:"#fff","stroke-width":"1.5"}));});
    svg.setAttribute("aria-label",NAMES.map(function(name,i){return name+" "+values[i]+(isBasque?" / 100":isEnglish?" out of 100":" de 100");}).join(", "));
  }
  function initMastery() {
    var root=document.querySelector("[data-s3-mastery]"); if(!root) return;
    var select=Array.from(root.querySelectorAll("[data-s3-profile]"));
    var moments=Array.from(root.querySelectorAll("[data-s3-moment]"));
    var svg=root.querySelector("[data-s3-radar]");
    var bars=root.querySelector("[data-s3-bars]");
    var title=root.querySelector("[data-s3-profile-title]");
    var desc=root.querySelector("[data-s3-profile-description]");
    var next=root.querySelector("[data-s3-next]");
    if(!svg||!bars||!title||!desc||!next)return;
    var profile="a",moment="t0";
    function render() {
      var data=PROFILES[profile],values=data[moment];
      title.textContent=data.name;
      desc.textContent=data.intro;
      next.textContent=(moment==="t0"?(isPortuguese?"Próximo desafio sugerido (hipotético): ":isBasque?"Proposatutako hurrengo erronka (hipotetikoa): ":isEnglish?"Suggested next challenge (hypothetical): ":"Siguiente desafío sugerido (hipotético): "):(isPortuguese?"Trajetória de aprendizagem ilustrativa: ":isBasque?"Ikaskuntza-ibilbide ilustratiboa: ":isEnglish?"Illustrative learning trajectory: ":"Trayectoria ilustrativa: "))+data.next;
      drawRadar(svg,values);
      bars.replaceChildren();
      values.forEach(function(value,i){
        var row=document.createElement("div");row.className="s3-minirow";
        var label=document.createElement("span");label.textContent=NAMES[i];
        var track=document.createElement("div");track.className="s3-minitrack";
        var fill=document.createElement("span");fill.style.width=value+"%";track.appendChild(fill);
        var val=document.createElement("b");val.textContent=value+"/100";
        row.append(label,track,val);bars.appendChild(row);
      });
      select.forEach(function(btn){var active=btn.getAttribute("data-s3-profile")===profile;btn.setAttribute("aria-pressed",String(active));btn.classList.toggle("s3-selected",active);});
      moments.forEach(function(btn){var active=btn.getAttribute("data-s3-moment")===moment;btn.setAttribute("aria-pressed",String(active));btn.classList.toggle("s3-selected",active);});
    }
    select.forEach(function(btn){btn.addEventListener("click",function(){profile=btn.getAttribute("data-s3-profile");render();});});
    moments.forEach(function(btn){btn.addEventListener("click",function(){moment=btn.getAttribute("data-s3-moment");render();});});
    render();
  }

  var EXAMPLES = {
    ingresos: {
      category:"Ciencias sociales · tendencia central",name:"Ingresos y valores extremos",
      question:"En una comuna la media de ingresos es muy superior a la mediana. ¿Qué significa?",
      initial:"La mayoría gana el ingreso promedio porque la media indica el sueldo típico de la comuna.",
      feedback:"¿Una media alta implica que la mayoría gana ese monto? ¿Qué ocurriría si pocas personas tuvieran ingresos extraordinariamente altos?",
      revision:"No necesariamente. Unos pocos ingresos extremos pueden elevar la media; la mediana puede describir mejor el ingreso central de la población.",
      evidence:"Interpretación de media/mediana; detección de valores extremos; revisión de una generalización. Próximo desafío posible: trasladar el principio a otra distribución."
    },
    salud: {
      category:"Salud · proporciones",name:"Frecuencia y denominador",
      question:"En el centro A, 20 de 80 pacientes presentan síntomas; en el centro B, 20 de 200. ¿Tienen la misma prevalencia observada?",
      initial:"Sí, ambos centros tienen 20 pacientes con síntomas.",
      feedback:"¿Estás comparando cantidades absolutas o proporciones? ¿Qué parte corresponde al total de cada centro?",
      revision:"No. En A son 20/80 = 25 % y en B son 20/200 = 10 %. La frecuencia absoluta coincide, pero las proporciones difieren.",
      evidence:"Cálculo e interpretación de porcentajes, comparación con denominadores diferentes y capacidad de rectificación."
    },
    encuestas: {
      category:"Metodología · muestras",name:"¿Podemos generalizar?",
      question:"Una encuesta voluntaria aplicada a 120 estudiantes de una universidad concluye que «la juventud chilena opina…». ¿Qué te parece?",
      initial:"Como respondieron 120 personas, la encuesta refleja lo que opina la juventud chilena.",
      feedback:"¿Quiénes tuvieron oportunidad de responder? ¿Hay evidencia de que la muestra represente a toda la juventud del país?",
      revision:"No podemos generalizar sin examinar el diseño de selección. Se trata de respuestas de un grupo particular de estudiantes, con posibles sesgos.",
      evidence:"Reconocimiento de población y muestra; crítica de inferencias; revisión de supuestos de representatividad."
    },
    ingenieria: {
      category:"Ingeniería · dispersión",name:"La media no alcanza",
      question:"Dos líneas producen piezas de longitud media 10 cm. La primera varía entre 9,9 y 10,1 cm; la segunda entre 9 y 11 cm. ¿Son equivalentes?",
      initial:"Sí, tienen el mismo promedio de 10 cm.",
      feedback:"¿Qué diferencia hay en la variabilidad? ¿Alcanza con una medida central para juzgar la consistencia de la producción?",
      revision:"No. Aunque las medias son iguales, la segunda línea presenta mucha mayor dispersión y podría incumplir tolerancias.",
      evidence:"Comparación de distribuciones; interpretación de dispersión; aplicación de un concepto estadístico a control de calidad."
    }
  };
  var STAGES=[
    {key:"question",title:"01 · Desafío",role:"Consigna del juego"},
    {key:"initial",title:"02 · Producción",role:"Respuesta inicial del estudiante"},
    {key:"feedback",title:"03 · Fricción",role:"Pregunta orientadora del sistema"},
    {key:"revision",title:"04 · Revisión",role:"Nueva respuesta del estudiante"},
    {key:"evidence",title:"05 · Evidencia",role:"Qué podría observar el sistema"}
  ];

  // Content is localized at the data layer. The interaction logic remains shared.
  var isPortuguese = /\/pt\/(?:[^/]+)?$/.test(window.location.pathname);
  var isEnglish = /\/en\/(?:[^/]+)?$/.test(window.location.pathname);
  var isBasque = /\/eu\/(?:[^/]+)?$/.test(window.location.pathname);
  if (isEnglish) {
    DIMENSIONS = {
      conceptos:{title:"Statistical concepts",summary:"What does the learner know about variables, measures, distributions, sampling, and probability?",example:"Someone may understand the mean but confuse it with the median when outliers are present.",evidence:"Responses linked to each statistical concept. 'Not assessed' must not be treated as 'low mastery'."},
      operaciones:{title:"Statistical operations",summary:"What can a learner do: recognize, describe, calculate, compare, interpret, contextualize, critique, or transfer?",example:"Two learners calculate a proportion correctly, but only one can explain its meaning in a health-related context.",evidence:"Observed procedures and explanations across activities."},
      profundidad:{title:"Interpretive depth N1–N4",summary:"N1: technical reading. N2: statistical interpretation. N3: substantive interpretation. N4: critical examination of assumptions and limitations.",example:"An N1 answer identifies a percentage; an N3 answer relates it to the phenomenon under study.",evidence:"Activity-specific rubrics. Interpretive depth is only one dimension of the profile."},
      errores:{title:"Recurring errors",summary:"Patterns of misunderstanding that inform new learning opportunities, not permanent labels.",example:"Treating association as causality, or comparing counts without examining denominators.",evidence:"Records of specific mistakes, their contexts, recurrence, and possible correction."},
      requisitos:{title:"Conceptual prerequisites",summary:"Prior knowledge needed to tackle a new question: interpreting percentages requires understanding proportions and reference groups.",example:"Before comparing rates between regions, check what population each denominator represents.",evidence:"Curriculum map and prior work, with prerequisite links reviewed by educators."},
      trayectoria:{title:"Learning path and revision",summary:"Changes between initial responses, feedback, and revised responses.",example:"A learner notices a missing assumption and rewrites an argument without being given a ready-made answer.",evidence:"Sequences of attempts. One revision cannot establish a stable ability or measure resilience."}
    };
    NAMES = ["Recognize","Calculate","Compare","Interpret","Contextualize","Critique","Transfer"];
    PROFILES = {
      a:{name:"Profile A · stronger computation",intro:"Comfortable with procedures, but still developing contextual interpretation and transfer.",t0:[88,91,67,58,39,33,24],t2:[90,91,74,71,64,52,48],next:"Try a task requiring contextual interpretation and transfer, rather than repeating another calculation."},
      b:{name:"Profile B · stronger interpretation",intro:"Contextual and critical interpretation are relatively strong; procedural calculation needs further practice.",t0:[72,43,65,79,82,74,69],t2:[78,53,71,81,83,77,72],next:"Strengthen calculation and technical checks while building on the learner's interpretive abilities."}
    };
    EXAMPLES = {
      ingresos:{
        category:"Social sciences · measures of center",name:"Income and outliers",
        question:"Mean income is much higher than median income in a municipality. What might this mean?",
        initial:"Most people earn the average income, since the mean shows the typical salary.",
        feedback:"Does a high mean imply that most people earn that amount? What if a few people have exceptionally high incomes?",
        revision:"Not necessarily. A few extreme values may pull the mean upward; the median could better reflect the center of this income distribution.",
        evidence:"Interpretation of mean and median; recognition of outliers; revision of an overgeneralization. A possible next step is to transfer this insight to another distribution."
      },
      salud:{
        category:"Health · proportions",name:"Counts and denominators",
        question:"Center A reports symptoms in 20 of 80 patients, while Center B reports 20 of 200. Are the observed proportions the same?",
        initial:"Yes, because both centers have 20 symptomatic patients.",
        feedback:"Are you comparing counts or proportions? How large is the patient population at each center?",
        revision:"No. Center A has 20/80 = 25% and Center B has 20/200 = 10%. Their counts match, but their proportions differ.",
        evidence:"Calculation and interpretation of percentages; comparison of different denominators; ability to revise a conclusion."
      },
      encuestas:{
        category:"Research methods · sampling",name:"Can we generalize?",
        question:"A voluntary survey of 120 students at one university reports what 'young Chileans think'. Is that conclusion justified?",
        initial:"Yes. With 120 respondents, the survey reflects young Chileans' opinions.",
        feedback:"Who had a chance to respond? Do we have evidence that the respondents represent young people across the country?",
        revision:"Not on this evidence alone. Without examining sampling design, we cannot generalize beyond this group; self-selection may introduce bias.",
        evidence:"Understanding populations and samples; critique of generalization; review of representativeness assumptions."
      },
      ingenieria:{
        category:"Engineering · variability",name:"The mean is not enough",
        question:"Two production lines make parts averaging 10 cm. Line 1 ranges from 9.9 to 10.1 cm; line 2 from 9 to 11 cm. Are they equivalent?",
        initial:"Yes, both have the same mean of 10 cm.",
        feedback:"How does their variability differ? Is the center alone enough to assess production consistency?",
        revision:"No. Their means match, but the second line varies much more and may fail quality tolerances.",
        evidence:"Comparison of distributions; interpretation of variability; transfer to quality control."
      }
    };
    STAGES = [
      {key:"question",title:"01 · Challenge",role:"Learning challenge"},
      {key:"initial",title:"02 · First response",role:"Student's first answer"},
      {key:"feedback",title:"03 · Feedback",role:"Guiding question from the system"},
      {key:"revision",title:"04 · Revision",role:"Student's revised answer"},
      {key:"evidence",title:"05 · Evidence",role:"What the system might observe"}
    ];
  }


  if (isBasque) {
    DIMENSIONS = {
      conceptos:{
        title:"Kontzeptu estatistikoak",
        summary:"Zer daki ikasleak aldagaiei, neurriei, banaketei, laginketari eta probabilitateari buruz?",
        example:"Batezbestekoa interpreta dezake, baina muturreko balioen aurrean medianarekin nahastu.",
        evidence:"Kontzeptu bakoitzari lotutako ariketetako erantzunak. 'Ebaluatu gabe' ez da 'gaitasun txikia'."
      },
      operaciones:{
        title:"Eragiketa estatistikoak",
        summary:"Zer egin dezake ikasleak: identifikatu, deskribatu, kalkulatu, alderatu, interpretatu, testuinguruan kokatu, kritikatu edo transferitu?",
        example:"Bi ikaslek proportzio bera ongi kalkulatzen dute, baina batek bakarrik azaltzen du haren esanahia osasun-testuinguruan.",
        evidence:"Jarduera mota desberdinetan behatutako prozedurak eta justifikazioak."
      },
      profundidad:{
        title:"Interpretazioaren sakontasuna: N1–N4",
        summary:"N1: irakurketa teknikoa. N2: interpretazio estatistikoa. N3: interpretazio substantiboa. N4: aurresuposizioen eta mugen azterketa kritikoa.",
        example:"N1 erantzun batek portzentajea identifikatzen du; N3 batek aztertutako fenomenoarekin lotzen du.",
        evidence:"Jarduera bakoitzari lotutako errubrikak. Ardatz honek ez ditu gainerako dimentsioak ordezten."
      },
      errores:{
        title:"Errepikatzen diren akatsak",
        summary:"Ikasteko aukera berriak bideratzen dituzten gaizki-ulertuak, ez etiketa iraunkorrak.",
        example:"Lotura estatistikoa kausalitatearekin nahastea edo zenbaketa absolutuak izendatzaileak aztertu gabe alderatzea.",
        evidence:"Akats zehatzen erregistroa, testuingurua, errepikapena eta zuzenketa posiblea."
      },
      requisitos:{
        title:"Aurrebaldintza kontzeptualak",
        summary:"Beste galdera batzuei heltzeko behar den aurretiko ezagutza: portzentajeak interpretatzeko proportzioak eta erreferentzia-taldeak ulertu behar dira.",
        example:"Eskualdeen tasak alderatu aurretik, izendatzaile bakoitzak zer populazio adierazten duen egiaztatu.",
        evidence:"Curriculumaren mapa eta aurreko jarduna; loturak irakasleek berrikusten dituzte."
      },
      trayectoria:{
        title:"Ikaskuntza-ibilbidea eta berrikusteko gaitasuna",
        summary:"Hasierako erantzunen, atzeraelikaduraren eta berrikusitako erantzunen arteko aldaketak aztertzen ditu.",
        example:"Ikasleak baztertutako aurresuposizio bat antzeman eta argudioa berridazten du, erantzun bukatua jaso gabe.",
        evidence:"Saiakeren sekuentziak; berrikuspen bakar batek ez du gaitasun egonkorra edo erresilientzia neurtzen."
      }
    };
    NAMES = ["Identifikatu","Kalkulatu","Alderatu","Interpretatu","Testuinguruan kokatu","Kritikatu","Transferitu"];
    PROFILES = {
      a:{
        name:"A profila · kalkulu sendoagoa",
        intro:"Prozeduretan eroso dabil, baina testuinguruko interpretazioa eta transferentzia garatu behar ditu.",
        t0:[88,91,67,58,39,33,24],t2:[90,91,74,71,64,52,48],
        next:"Testuinguruan kokatu eta transferitzea eskatzen duen jarduera bat probatu, kalkulu hutsa errepikatu ordez."
      },
      b:{
        name:"B profila · interpretazio sendoagoa",
        intro:"Testuinguruko arrazoibidea eta interpretazio kritikoa sendoagoak dira; kalkulu-prozedurek praktika gehiago behar dute.",
        t0:[72,43,65,79,82,74,69],t2:[78,53,71,81,83,77,72],
        next:"Kalkulua eta egiaztapen teknikoa landu, interpretazio-trebetasunak aprobetxatuz."
      }
    };
    EXAMPLES = {
      ingresos:{
        category:"Gizarte-zientziak · joera zentrala",
        name:"Diru-sarrerak eta muturreko balioak",
        question:"Udalerri batean, batez besteko diru-sarrera mediana baino askoz handiagoa da. Zer esan nahi du horrek?",
        initial:"Gehienek batez besteko diru-sarrera irabazten dute, batezbestekoak ohiko soldata erakusten duelako.",
        feedback:"Batezbesteko handiak esan nahi al du gehienek kopuru hori irabazten dutela? Eta gutxi batzuek oso diru-sarrera handiak badituzte?",
        revision:"Ez nahitaez. Muturreko balio gutxi batzuek batezbestekoa igo dezakete; medianak banaketaren erdigunea hobeto adieraz dezake.",
        evidence:"Batezbestekoaren eta medianaren interpretazioa, muturreko balioen identifikazioa eta orokortze baten berrikuspena. Hurrengo erronka: printzipioa beste banaketa batean aplikatzea."
      },
      salud:{
        category:"Osasuna · proportzioak",
        name:"Maiztasunak eta izendatzaileak",
        question:"A zentroan 80 pazientetik 20k sintomak dituzte; B zentroan, 200etik 20k. Behatutako proportzio bera al dute?",
        initial:"Bai, bietan 20 pazientek dituzte sintomak.",
        feedback:"Kopuru absolutuak ala proportzioak alderatzen ari zara? Zenbatekoa da zentro bakoitzeko paziente-kopurua?",
        revision:"Ez. A zentroan 20/80 = %25 dira; B zentroan 20/200 = %10. Kopuru absolutuak berdinak dira, baina proportzioak ez.",
        evidence:"Portzentajeen kalkulua eta interpretazioa, izendatzaile desberdinen alderaketa eta ondorio bat zuzentzeko gaitasuna."
      },
      encuestas:{
        category:"Ikerketa-metodoak · laginketa",
        name:"Orokortu al dezakegu?",
        question:"Unibertsitate bateko 120 ikasleren borondatezko inkesta batek «Txileko gazteek hala pentsatzen dute» ondorioztatzen du. Egokia al da?",
        initial:"Bai; 120 lagunek erantzun dutenez, inkestak Txileko gazteen iritzia islatzen du.",
        feedback:"Nork izan du erantzuteko aukera? Lagina herrialde osoko gazteen adierazgarria dela frogatzen duen ebidentziarik badago?",
        revision:"Ez dugu horretarako oinarririk. Laginaren hautaketa aztertu gabe ezin da talde honetatik harago orokortu; autohautaketak alborapena ekar dezake.",
        evidence:"Populazioaren eta laginaren bereizketa, orokortzeen azterketa kritikoa eta adierazgarritasunari buruzko aurresuposizioen berrikuspena."
      },
      ingenieria:{
        category:"Ingeniaritza · sakabanaketa",
        name:"Batezbestekoa ez da nahikoa",
        question:"Bi ekoizpen-lerrok 10 cm-ko batez besteko luzera duten piezak egiten dituzte. Lehenengoan 9,9–10,1 cm artean aldatzen da; bigarrenean 9–11 cm artean. Baliokideak al dira?",
        initial:"Bai, biek 10 cm-ko batezbestekoa dute.",
        feedback:"Nola bereizten da aldakortasuna? Nahikoa al da neurri zentrala ekoizpenaren koherentzia neurtzeko?",
        revision:"Ez. Batezbestekoak berdinak izan arren, bigarren lerroak sakabanaketa askoz handiagoa du eta kalitate-tolerantziak ez bete ditzake.",
        evidence:"Banaketen alderaketa, sakabanaketaren interpretazioa eta kontzeptu estatistiko baten aplikazioa kalitate-kontrolean."
      }
    };
    STAGES = [
      {key:"question",title:"01 · Erronka",role:"Jokoaren erronka"},
      {key:"initial",title:"02 · Hasierako erantzuna",role:"Ikaslearen lehen erantzuna"},
      {key:"feedback",title:"03 · Atzeraelikadura",role:"Sistemaren galdera gidaria"},
      {key:"revision",title:"04 · Berrikuspena",role:"Ikaslearen erantzun berrikusia"},
      {key:"evidence",title:"05 · Ebidentzia",role:"Sistemak beha dezakeena"}
    ];
  }


  if (isPortuguese) {
    DIMENSIONS = {
      conceptos:{title:"Conceitos estatísticos",summary:"O que o estudante sabe sobre variáveis, medidas, distribuições, amostragem e probabilidade?",example:"Pode compreender a média, mas confundi-la com a mediana na presença de valores extremos.",evidence:"Respostas vinculadas a cada conceito. Não avaliado não equivale a baixo domínio."},
      operaciones:{title:"Operações estatísticas",summary:"O que o estudante consegue fazer: reconhecer, descrever, calcular, comparar, interpretar, contextualizar, criticar ou transferir?",example:"Dois estudantes calculam corretamente uma proporção, mas só um explica seu significado em saúde.",evidence:"Procedimentos e justificativas observados em diferentes atividades."},
      profundidad:{title:"Profundidade interpretativa N1–N4",summary:"N1: leitura técnica. N2: interpretação estatística. N3: interpretação substantiva. N4: exame crítico dos pressupostos e limites.",example:"Uma resposta N1 identifica a porcentagem; uma N3 a relaciona ao fenômeno estudado.",evidence:"Rubricas específicas da atividade. Este eixo não substitui as demais dimensões."},
      errores:{title:"Erros recorrentes",summary:"Padrões de equívocos que orientam novas oportunidades de aprendizagem, não rótulos permanentes.",example:"Confundir associação com causalidade ou comparar contagens sem examinar denominadores.",evidence:"Registro de erros, contexto, recorrência e eventual correção."},
      requisitos:{title:"Pré-requisitos conceituais",summary:"Conhecimentos prévios necessários para enfrentar uma nova questão. Interpretar porcentagens exige compreender proporções e grupos de referência.",example:"Antes de comparar taxas regionais, verifique a população representada por cada denominador.",evidence:"Mapa curricular e desempenho anterior, com relações revisadas por educadores."},
      trayectoria:{title:"Trajetória de aprendizagem e revisão",summary:"Mudanças entre respostas iniciais, feedback e respostas revisadas.",example:"Um estudante reconhece um pressuposto omitido e reformula o argumento sem receber a resposta pronta.",evidence:"Sequências de tentativas. Uma revisão isolada não comprova habilidade estável nem mede resiliência."}
    };
    NAMES = ["Reconhecer","Calcular","Comparar","Interpretar","Contextualizar","Criticar","Transferir"];
    PROFILES = {
      a:{name:"Perfil A · cálculo mais sólido",intro:"Domina procedimentos, mas ainda desenvolve interpretação contextualizada e transferência.",t0:[88,91,67,58,39,33,24],t2:[90,91,74,71,64,52,48],next:"Experimente uma tarefa que exija contextualizar e transferir, em vez de repetir outro cálculo."},
      b:{name:"Perfil B · interpretação mais sólida",intro:"A interpretação contextual e crítica é relativamente forte; o cálculo precisa de mais prática.",t0:[72,43,65,79,82,74,69],t2:[78,53,71,81,83,77,72],next:"Reforce cálculo e verificação técnica aproveitando as habilidades interpretativas."}
    };
    EXAMPLES = {
      ingresos:{category:"Ciências sociais · medidas de tendência central",name:"Renda e valores extremos",question:"Em um município, a renda média é muito superior à mediana. O que isso pode significar?",initial:"A maioria das pessoas ganha a renda média, pois ela representa o salário típico.",feedback:"Uma média alta implica que a maioria ganha esse valor? E se poucas pessoas tiverem rendas excepcionalmente altas?",revision:"Não necessariamente. Alguns valores extremos podem elevar a média; a mediana pode representar melhor o centro da distribuição.",evidence:"Interpretação de média e mediana; reconhecimento de valores extremos; revisão de uma generalização. Um próximo passo seria transferir a ideia a outra distribuição."},
      salud:{category:"Saúde · proporções",name:"Contagens e denominadores",question:"O centro A registra sintomas em 20 de 80 pacientes; o centro B, em 20 de 200. As proporções observadas são iguais?",initial:"Sim, pois ambos têm 20 pacientes com sintomas.",feedback:"Você está comparando contagens ou proporções? Quantos pacientes há em cada centro?",revision:"Não. No centro A, 20/80 = 25%; no B, 20/200 = 10%. As contagens são iguais, mas as proporções diferem.",evidence:"Cálculo e interpretação de porcentagens; comparação de denominadores; revisão de uma conclusão."},
      encuestas:{category:"Métodos de pesquisa · amostragem",name:"Podemos generalizar?",question:"Uma pesquisa voluntária com 120 estudantes de uma universidade afirma o que pensam os jovens chilenos. A conclusão é justificada?",initial:"Sim. Com 120 participantes, a pesquisa reflete a opinião dos jovens chilenos.",feedback:"Quem teve oportunidade de responder? Há evidências de que representam os jovens do país?",revision:"Não apenas com essas evidências. Sem examinar a amostragem, não podemos generalizar além do grupo; a autoseleção pode introduzir viés.",evidence:"Compreensão de população e amostra; crítica à generalização e aos pressupostos de representatividade."},
      ingenieria:{category:"Engenharia · variabilidade",name:"A média não basta",question:"Duas linhas produzem peças com média de 10 cm. A primeira varia de 9,9 a 10,1 cm e a segunda de 9 a 11 cm. São equivalentes?",initial:"Sim, ambas têm média de 10 cm.",feedback:"Como a variabilidade difere? O centro basta para avaliar a consistência da produção?",revision:"Não. As médias são iguais, mas a segunda linha varia muito mais e pode não respeitar as tolerâncias de qualidade.",evidence:"Comparação de distribuições; interpretação da variabilidade; transferência ao controle de qualidade."}
    };
    STAGES = [
      {key:"question",title:"01 · Desafio",role:"Desafio de aprendizagem"},
      {key:"initial",title:"02 · Primeira resposta",role:"Primeira resposta do estudante"},
      {key:"feedback",title:"03 · Feedback",role:"Pergunta orientadora do sistema"},
      {key:"revision",title:"04 · Revisão",role:"Resposta revisada do estudante"},
      {key:"evidence",title:"05 · Evidências",role:"O que o sistema poderia observar"}
    ];
  }

  function initScenarios() {
    document.querySelectorAll("[data-s3-examples]").forEach(function(root){
      var choices=Array.from(root.querySelectorAll("[data-s3-example]"));
      var steps=Array.from(root.querySelectorAll("[data-s3-stage]"));
      var heading=root.querySelector("[data-s3-example-heading]");
      var role=root.querySelector("[data-s3-example-role]");
      var text=root.querySelector("[data-s3-example-text]");
      var counter=root.querySelector("[data-s3-example-counter]");
      if(!choices.length||!steps.length||!heading||!role||!text)return;
      var scenario="ingresos",stage=0;
      function render(){
        var e=EXAMPLES[scenario],s=STAGES[stage];
        heading.textContent=e.name+" · "+e.category;
        role.textContent=s.role;
        text.textContent=e[s.key];
        if(counter)counter.textContent=(stage+1)+(isBasque?" / ":isEnglish?" of ":" de ")+STAGES.length+(isPortuguese?" · exemplo simulado":isBasque?" · adibide simulatua":isEnglish?" · simulated example":" · ejemplo simulado");
        choices.forEach(function(b){var active=b.getAttribute("data-s3-example")===scenario;b.classList.toggle("s3-selected",active);b.setAttribute("aria-pressed",String(active));});
        steps.forEach(function(b){var active=Number(b.getAttribute("data-s3-stage"))===stage;b.classList.toggle("s3-selected",active);b.setAttribute("aria-pressed",String(active));});
      }
      choices.forEach(function(b){b.addEventListener("click",function(){scenario=b.getAttribute("data-s3-example");stage=0;render();});});
      steps.forEach(function(b){b.addEventListener("click",function(){stage=Number(b.getAttribute("data-s3-stage"));render();});});
      var next=root.querySelector("[data-s3-example-next]");
      if(next)next.addEventListener("click",function(){stage=(stage+1)%STAGES.length;render();});
      render();
    });
  }
  function boot() {initSplash();initDimensions();initMastery();initScenarios();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});
  else boot();
})();