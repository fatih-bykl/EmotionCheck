// Client-side psycholinguistic Turkish tone analyzer
// Runs directly in browser if backend is not reachable

export function analyzeToneClient(text, recipient = 'patron', customRules = []) {
  const lower = text.toLowerCase();

  const passiveMarkers = [
    'bunu daha önce de söyledim', 'daha önce de konuştuk', 'anlatabildim mi', 'yine mi',
    'sağ ol ya', 'sen bilirsin', 'zahmet olmazsa', 'zahmet olacak ama', 'her zamanki gibi',
    'ilgilenirsiniz artık', 'farkındaysan', 'bilmem farkında mısın', 'hatırlatmak gerekirse',
    'tabii her zamanki gibi', 'sana kalmış', 'ben karışmıyorum', 'cevap vermeye niyetin var mı'
  ];

  const accusatoryMarkers = [
    'sorumsuzluk', 'saçmalık', 'hata sizde', 'senin hatan', 'neden yapmadın', 'beceremediniz',
    'kabul edilemez', 'rezalet', 'yalan', 'saygısızlık', 'haddini bil', 'özen göstermiyorsun',
    'hiç dinlemiyorsun', 'hep aynısını yapıyorsun', 'asla', 'hiçbir zaman'
  ];

  const commandingMarkers = [
    'derhal', 'hemen yap', 'şimdi gönder', 'bekliyorum acele et', 'yapmak zorundasın',
    'çabuk ol', 'akıl vermek gibi olmasın ama', 'sana emrediyorum', 'bunu bitir', 'bana hesap ver'
  ];

  const defensiveMarkers = [
    'benim suçum değil', 'bana öyle denmedi', 'ben ne yapayım', 'bana sormadınız',
    'benim sorumluluğumda değil', 'başkasına söyle', 'elimden bir şey gelmez', 'ben uyardım'
  ];

  let passiveScore = 15;
  let accusatoryScore = 10;
  let commandingScore = 10;
  let defensiveScore = 10;
  let professionalScore = 25;

  const flaggedPhrases = [];

  // Custom rules from admin panel
  if (Array.isArray(customRules)) {
    customRules.forEach((rule) => {
      if (rule.phrase && lower.includes(rule.phrase.toLowerCase())) {
        if (rule.tone.includes('Pasif')) passiveScore += (rule.weight || 25);
        else if (rule.tone.includes('Sert') || rule.tone.includes('Suç')) accusatoryScore += (rule.weight || 25);
        else if (rule.tone.includes('Emir')) commandingScore += (rule.weight || 25);
        else if (rule.tone.includes('Savun')) defensiveScore += (rule.weight || 20);

        flaggedPhrases.push({
          phrase: rule.phrase,
          type: rule.tone,
          reason: 'Yönetici kuralı: Bu ifade karşı tarafta direnç uyandıran riskli bir kalıp olarak tanımlandı.',
        });
      }
    });
  }

  // Check passive-aggressive
  passiveMarkers.forEach((m) => {
    if (lower.includes(m)) {
      passiveScore += 25;
      professionalScore -= 10;
      flaggedPhrases.push({
        phrase: m,
        type: 'Pasif-Agresif',
        reason: 'İğneleyici ve üstü kapalı sitem barındırıyor; karşı tarafta suçluluk veya savunma psikolojisi yaratır.',
      });
    }
  });

  // Check accusatory
  accusatoryMarkers.forEach((m) => {
    if (lower.includes(m)) {
      accusatoryScore += 25;
      professionalScore -= 15;
      flaggedPhrases.push({
        phrase: m,
        type: 'Suçlayıcı / Sert',
        reason: 'Doğrudan karşı tarafın niyetine veya kişiliğine saldırı olarak algılanabilir; diyaloğu kilitler.',
      });
    }
  });

  // Check commanding
  commandingMarkers.forEach((m) => {
    if (lower.includes(m)) {
      commandingScore += 25;
      professionalScore -= 10;
      flaggedPhrases.push({
        phrase: m,
        type: 'Emir Verici / Hiyerarşik',
        reason: 'Rica veya ortak hedef yerine doğrudan direktif veriyor; ast-üst veya eş dengesini zedeler.',
      });
    }
  });

  // Check defensive
  defensiveMarkers.forEach((m) => {
    if (lower.includes(m)) {
      defensiveScore += 20;
      professionalScore -= 5;
      flaggedPhrases.push({
        phrase: m,
        type: 'Savunmacı',
        reason: 'Sorumluluktan kaçınma izlenimi yaratır ve çözüm üretmek yerine direnç gösterir.',
      });
    }
  });

  if (text.includes('!')) {
    accusatoryScore += 10;
    commandingScore += 10;
  }
  if (text.includes('?!') || text.includes('!?')) {
    passiveScore += 15;
    accusatoryScore += 15;
  }
  if (text.toUpperCase() === text && text.length > 15) {
    accusatoryScore += 30;
    commandingScore += 25;
    flaggedPhrases.push({
      phrase: 'BÜYÜK HARFLERLE YAZIM',
      type: 'Bağırma / Agresif',
      reason: 'Tüm metnin büyük harfle yazılması dijital iletişimde bağırma ve tehditkar ton olarak algılanır.',
    });
  }

  let totalRaw = passiveScore + accusatoryScore + commandingScore + defensiveScore + professionalScore;
  const pPassive = Math.round((passiveScore / totalRaw) * 100);
  const pAccusatory = Math.round((accusatoryScore / totalRaw) * 100);
  const pCommanding = Math.round((commandingScore / totalRaw) * 100);
  const pDefensive = Math.round((defensiveScore / totalRaw) * 100);
  const pProfessional = Math.max(5, 100 - (pPassive + pAccusatory + pCommanding + pDefensive));

  const tones = [
    { label: 'Pasif-Agresif', percentage: pPassive, color: '#f59e0b' },
    { label: 'Suçlayıcı / Sert', percentage: pAccusatory, color: '#ef4444' },
    { label: 'Emir Verici / Otoriter', percentage: pCommanding, color: '#8b5cf6' },
    { label: 'Savunmacı', percentage: pDefensive, color: '#d97706' },
    { label: 'Profesyonel / Sakin', percentage: pProfessional, color: '#10b981' },
  ].sort((a, b) => b.percentage - a.percentage);

  let perception = '';
  switch (recipient) {
    case 'patron':
      perception = 'Patronunuz veya yöneticiniz bu mesajı hiyerarşik sınırları zorlayan, hesap sorucu veya yetkisine meydan okuyucu olarak algılayabilir. Şikayet etmek yerine çözüm önermeniz ve rica kipi kullanmanız beklenir.';
      break;
    case 'es':
      perception = 'Eşiniz veya partneriniz bu mesajı duygusal mesafe, soğukluk veya küskünlük olarak algılayabilir. "Sen zaten hep böylesin" mesajı vererek savunmaya geçmesine veya iletişimi kapatmasına yol açabilir.';
      break;
    case 'musteri':
      perception = 'Müşteriniz veya iş ortağınız bu mesajda yetersiz empati ve ilgisizlik hissedecektir. Firmanızın çözüm odaklı değil suçlayıcı davrandığını düşünüp güvenini kaybedebilir.';
      break;
    case 'hoca':
      perception = 'Hocanız veya akademisyeniniz mesajı saygı sınırlarını aşan, talepkar veya emir verici bulabilir. Üniversite etiği gereği daha resmi ve ricacı bir üslup tercih edilmelidir.';
      break;
    case 'arkadas':
      perception = 'İş arkadaşınız bu ifadeleri takım ruhuna aykırı, üstten bakan veya gereksiz yere gergin bulabilir. İş birliğini azaltabilir.';
      break;
    default:
      perception = 'Karşı taraf mesajı savunmacı veya gergin bulabilir; odaklanılan iş yerine kullanılan üsluba takılma ihtimali çok yüksektir.';
  }

  const revisions = generateSmartRevisions(text);

  return {
    tones,
    perception,
    dominantTone: `${tones[0].label} (%${tones[0].percentage})`,
    riskLevel: tones[0].percentage > 40 && tones[0].label !== 'Profesyonel / Sakin' ? 'Yüksek Risk' : 'Düşük / Orta Risk',
    flaggedPhrases,
    revisions,
  };
}

function generateSmartRevisions(originalText) {
  const clean = originalText.replace(/[!]{2,}/g, '!').trim();
  const isDelay = /gecik|bitme|yetiş|hala|hazır değil|ne zaman/i.test(clean);
  const isQuestioning = /neden|niçin|niye|ne hakla|nasıl olur/i.test(clean);
  const isRefusal = /yapamam|olmaz|edemem|mümkün değil|ilgilenmem/i.test(clean);

  let polite = '';
  let assertive = '';
  let corporate = '';
  let friendly = '';

  if (isDelay) {
    polite = `Merhaba, süreçle ilgili son durumu merak ettim. Bir aksaklık varsa destek olabileceğim bir konu bulunuyor mu? Kolaylıklar dilerim.`;
    assertive = `İlgili çalışmanın teslim tarihi geçmiş görünüyor. Takvimi güncel tutabilmemiz adına en geç bugün saat 16:00'ya kadar güncel durumu paylaşmanızı rica ederim.`;
    corporate = `Konu hakkında mutabık kalınan takvim çerçevesinde süreç durumunun tarafımıza iletilmesini saygılarımla rica eder, iyi çalışmalar dilerim.`;
    friendly = `Selam! Bu işin durumunu merak ettim, takıldığın bir yer olursa paslaşabiliriz. Güncel durumu paylaşırsan sevinirim :)`;
  } else if (isQuestioning) {
    polite = `Konuyu daha sağlıklı netleştirebilmek adına detayları birlikte gözden geçirebilir miyiz? Fikrinizi duymaktan memnuniyet duyarım.`;
    assertive = `Bu kararın arka planındaki gerekçeleri tam olarak anlayabilmemiz için temel sebepleri paylaşmanızı bekliyorum.`;
    corporate = `Alınan karara ve uygulamaya ilişkin teknik ve operasyonel gerekçelerin tarafımıza iletilmesi hususunda desteğinizi rica ederiz.`;
    friendly = `Selamlar, bu kararın detaylarını biraz daha açabilir misin? Birlikte üzerinden geçersek harika olur.`;
  } else if (isRefusal) {
    polite = `Şu anki iş yoğunluğum nedeniyle bu talebi mevcut haliyle karşılamam maalesef mümkün görünmüyor. Farklı bir zamanlama veya alternatif bir çözüm düşünebilir miyiz?`;
    assertive = `Mevcut önceliklerimiz doğrultusunda bu talebi şu anda iş planımıza dahil edemiyoruz. Alternatif bir teslim tarihi üzerinde anlaşabiliriz.`;
    corporate = `Mevcut kaynak ve iş yükü planlaması çerçevesinde söz konusu talebin karşılanması şu aşamada uygun bulunmamaktadır. Bilgilerinize sunarız.`;
    friendly = `Şu anda elimdeki işler çok sıkışık olduğu için buna yetişemiyorum. İlerleyen günlerde tekrar değerlendirelim mi?`;
  } else {
    polite = `Konuyla ilgili görüşlerimi paylaşmak istedim. Rica etsem bu hususu karşılıklı değerlendirip en uygun çözümü birlikte üretebilir miyiz?`;
    assertive = `Hedeflerimizin aksamaması adına bu konudaki beklentimizi netleştirmek istiyorum. Belirlenen çerçevede ilerlememiz kritik önem taşıyor.`;
    corporate = `İlgili konunun kurumsal prosedürler ve hedefler doğrultusunda değerlendirilerek sonucun bildirilmesini arz/rica ederim.`;
    friendly = `Selam, bu konu hakkında konuşmak istedim. Müsait olduğunda hızlıca üzerinden geçebilir miyiz?`;
  }

  return {
    polite: {
      title: 'Daha Nazik & Empatik',
      text: polite,
      explanation: 'Sert veya suçlayıcı ifadeler elendi; empati ve iş birliği daveti eklendi.',
      icon: 'HeartHandshake',
    },
    assertive: {
      title: 'Daha Net & Asertif',
      text: assertive,
      explanation: 'Kabalığa düşmeden, net sınırlar, somut saat ve açık beklenti belirlendi.',
      icon: 'Target',
    },
    corporate: {
      title: 'Kurumsal & Resmi',
      text: corporate,
      explanation: 'Yazışma kurallarına uygun, tarafsız, resmi ve saygılı bir dil kullanıldı.',
      icon: 'Building2',
    },
    friendly: {
      title: 'Dostane & Sıcak',
      text: friendly,
      explanation: 'Gerilimi düşüren samimi ve yapıcı bir üslup tercih edildi.',
      icon: 'Smile',
    },
  };
}
