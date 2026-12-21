function getRandomPage(min = 1, max = 115) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
// функция получения всех скинов
export async function getAllSkins(request) {
  const API_BASE_URL = process.env.API_BASE_URL;

  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL is not defined');
  }

  const randomPage = getRandomPage();
  const url = `${API_BASE_URL}/skins?page=${randomPage}&limit=100&sortOrder=desc&singleExterior=false&singleExteriorAll=false`;
  const response = await request.get(url, {
    headers: {
      accept: 'application/json',
    },
  });

  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(`Failed to fetch skins. Status: ${response.status()} Body: ${bodyText}`);
  }

  const json = await response.json();
  const skins = Array.isArray(json.data) ? json.data : [];

  if (!skins.length) {
    console.log('getAllSkins(): empty skins array, raw JSON:', JSON.stringify(json, null, 2));
    throw new Error('Skins list is empty or invalid');
  }
  return skins;
}

// функция выбора случайного скина
export function pickRandomSkin(skins) {
  const index = Math.floor(Math.random() * skins.length);
  return skins[index];
}

// функция проверки, что скин не из исключаемых категорий
function isExcludedCategory(skin) {
  const slug = skin.category?.slug?.toLowerCase() || '';
  const name = skin.category?.displayName?.toLowerCase() || '';

  return (
    slug.includes('sticker') ||
    slug.includes('music') ||
    slug.includes('charm') ||
    name.includes('sticker') ||
    name.includes('music') ||
    name.includes('charm')
  );
}

// функция проверки, что скин имеет имя и не из исключаемых категорий
function isValidNonExcludedSkin(skin) {
  const hasName = typeof skin.marketHashName === 'string' && skin.marketHashName.trim().length > 0;

  return hasName && !isExcludedCategory(skin);
}

// функция выбора случайного скина, не из исключаемых категорий, с повторными попытками
export async function pickRandomNonExcludedSkinWithRetry(request, maxTries = 10) {
  for (let attempt = 1; attempt <= maxTries; attempt++) {
    const skins = await getAllSkins(request);
    const valid = skins.filter(isValidNonExcludedSkin);

    if (valid.length > 0) {
      return valid[Math.floor(Math.random() * valid.length)];
    }

    console.log(`Attempt ${attempt}: no valid non-excluded skins found, retrying...`);
  }

  throw new Error(`No valid non-excluded skins found after ${maxTries} attempts`);
}

// функция классификации скина
export function classifySkin(skin) {
  const name = skin.marketHashName || skin.displayName || '';
  const hasStatTrakPrices = skin.statTrakMinPrice != null || skin.statTrakMaxPrice != null;
  const hasSouvenirPrices = skin.minSouvenirPrice != null || skin.maxSouvenirPrice != null;

  return {
    name,
    hasExterior: !!skin.exterior,
    isStatTrak: hasStatTrakPrices,
    isSouvenir: hasSouvenirPrices,
  };
}

// функция получения всех музыкальных скинов
export async function getMusicKits(request) {
  const API_BASE_URL = process.env.API_BASE_URL;

  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL is not defined');
  }

  const url = `${API_BASE_URL}/skins?page=1&limit=100&sortBy=rarity&sortOrder=desc&category=Music-Kits`;
  const response = await request.get(url, {
    headers: {
      accept: 'application/json',
    },
  });

  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(`Failed to fetch music kits. Status: ${response.status()} Body: ${bodyText}`);
  }

  const json = await response.json();
  const skins = Array.isArray(json.data) ? json.data : [];

  if (!skins.length) {
    console.log('getMusicKits(): empty skins array, raw JSON:', JSON.stringify(json, null, 2));
    throw new Error('Music kits list is empty or invalid');
  }

  return skins;
}

// функция выбора случайного СтатТрек музыкального скина
export function pickRandomStatTrakMusicKit(musicKits) {
  const candidates = musicKits.filter(
    (kit) => kit.statTrakMinPrice != null || kit.statTrakMaxPrice != null
  );

  const source = candidates.length ? candidates : musicKits;
  const index = Math.floor(Math.random() * source.length);
  return source[index];
}

// функция получения все СтатТрек скинов со страницы
export async function getStatTrakSkinsPage(request, page = 1) {
  const API_BASE_URL = process.env.API_BASE_URL;

  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL is not defined');
  }

  const url = `${API_BASE_URL}/skins?page=${page}&limit=100&sortBy=rarity&sortOrder=desc&specifics=stattrak`;
  const response = await request.get(url, {
    headers: { accept: 'application/json' },
  });

  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(
      `Failed to fetch StatTrak skins. Status: ${response.status()} Body: ${bodyText}`
    );
  }

  const json = await response.json();
  const skins = Array.isArray(json.data) ? json.data : [];
  return skins;
}

// функция выбора случайного СтатТрек скина
export async function pickRandomStatTrakSkin(request) {
  const totalPages = 14;

  const isMusicKit = (skin) => {
    const slug = skin.category?.slug?.toLowerCase() || '';
    const name = skin.category?.displayName?.toLowerCase() || '';
    return slug.includes('music') || name.includes('music');
  };

  const hasValidStatTrak = (skin) => skin.statTrakMinPrice != null || skin.statTrakMaxPrice != null;

  for (let attempt = 1; attempt <= 10; attempt++) {
    const randomPage = Math.floor(Math.random() * totalPages) + 1;

    const skins = await getStatTrakSkinsPage(request, randomPage);

    if (!skins.length) continue;

    const valid = skins.filter((skin) => !isMusicKit(skin) && hasValidStatTrak(skin));

    if (valid.length > 0) {
      const index = Math.floor(Math.random() * valid.length);
      return valid[index];
    }

    console.log(`Attempt ${attempt}: no valid StatTrak skins found, retrying...`);
  }

  throw new Error('No valid StatTrak skins found after retries.');
}

// функция получения всех Souvenir скинов со страницы
export async function getSouvenirSkinsPage(request, page = 1) {
  const API_BASE_URL = process.env.API_BASE_URL;

  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL is not defined');
  }

  const url = `${API_BASE_URL}/skins?page=${page}&limit=100&sortBy=rarity&sortOrder=desc&specifics=souvenir`;
  const response = await request.get(url, {
    headers: { accept: 'application/json' },
  });

  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(
      `Failed to fetch Souvenir skins. Status: ${response.status()} Body: ${bodyText}`
    );
  }

  const json = await response.json();
  const skins = Array.isArray(json.data) ? json.data : [];
  return skins;
}

// функция выбора случайного Souvenir скина
export async function pickRandomSouvenirSkin(request) {
  const totalPages = 8;

  const hasValidSouvenir = (skin) => skin.minSouvenirPrice != null || skin.maxSouvenirPrice != null;

  const isCharm = (skin) => {
    const slug = skin.category?.slug?.toLowerCase() || '';
    const name = skin.category?.displayName?.toLowerCase() || '';
    return slug.includes('charm') || name.includes('charm');
  };

  for (let attempt = 1; attempt <= 10; attempt++) {
    const randomPage = Math.floor(Math.random() * totalPages) + 1;
    const skins = await getSouvenirSkinsPage(request, randomPage);

    if (!skins.length) continue;

    const valid = skins.filter((skin) => !isCharm(skin) && hasValidSouvenir(skin));

    if (valid.length > 0) {
      const index = Math.floor(Math.random() * valid.length);
      return valid[index];
    }

    console.log(
      `Attempt ${attempt}: no valid Souvenir skins found on page ${randomPage}, retrying...`
    );
  }

  throw new Error('No valid Souvenir skins found after retries.');
}
