const ASSET = 'assets/';
const SUPABASE_BUCKET = 'wedding-photos';
const SUPABASE_CONFIG = window.SUPABASE_CONFIG || {};
const SUPABASE_KEY = SUPABASE_CONFIG.publishableKey || '';
const supabaseClient = window.supabase?.createClient && SUPABASE_CONFIG.url && SUPABASE_KEY
  ? window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_KEY)
  : null;
const LOCAL_GALLERY_KEY = 'lovequest-gallery-v1';
const LOCAL_GUEST_KEY = 'lovequest-guest-photos-v1';

const scenes = [
  {
    title: '첫 만남',
    chapter: 'CHAPTER 01',
    sign: '오스테리아세콘디',
    bg: 'osteria.png',
    objective: '오스테리아세콘디에서 음식 아이템을 모아보세요.',
    hint: '음식 아이템을 모은 뒤 예지에게 다가가세요',
    total: 3,
    partner: { x: 88, frame: 0 },
    player: { x: 10 },
    items: [
      { x: 28, y: 58, icon: '🍝', label: '파스타', tone: 'food' },
      { x: 50, y: 46, icon: '🍴', label: '포크', tone: 'food' },
      { x: 70, y: 61, icon: '♥', label: '첫눈에 반한 하트', tone: 'heart' },
    ],
    dialog: {
      kicker: 'FIRST MEETING UNLOCKED',
      title: '오스테리아세콘디에서',
      body: '소개팅으로 처음 만난 날.\n아직은 조금 어색했지만, 두 사람의 이야기는 여기서 시작됐어요.\n예지는 문열고 들어오는 관선이를 보고 첫눈에 반했대요.',
    },
  },
  {
    title: '생일날의 소주 3잔',
    chapter: 'CHAPTER 02',
    sign: '예지의 생일',
    bg: 'birthday.png',
    objective: '케이크와 소주 3잔을 준비해 생일을 완성하세요.',
    hint: '생일 아이템 4개를 모아 예지에게 다가가세요',
    total: 4,
    partner: { x: 88, frame: 0 },
    player: { x: 10 },
    items: [
      { x: 27, y: 56, icon: '🎂', label: '생일 케이크', tone: 'food' },
      { x: 45, y: 45, icon: '🥃', label: '소주 한 잔', tone: 'drink' },
      { x: 61, y: 58, icon: '🥃', label: '소주 두 잔', tone: 'drink' },
      { x: 74, y: 43, icon: '🥃', label: '소주 세 잔', tone: 'drink' },
    ],
    dialog: {
      kicker: 'BIRTHDAY MEMORY UNLOCKED',
      title: '예지 생일의 밤',
      body: '6개월 만에 술 마실 생각에 신난 예지.\n그런데 관선이는 소주 3잔을 마시고 잠들어버렸고…\n예지는 충격받은 채 같이 잠들었답니다.',
    },
  },
  {
    title: '쓰레기처럼 살아보자!',
    chapter: 'CHAPTER 03',
    sign: '금요일 낮술 데이트',
    bg: 'lazy-date.png',
    objective: '낮술·간식·하트를 모아 둘만의 하루를 완성하세요.',
    hint: '오늘의 추억 아이템을 모아 관선에게 다가가세요',
    total: 4,
    partner: { x: 87, frame: 0 },
    player: { x: 10 },
    items: [
      { x: 28, y: 55, icon: '🍱', label: '낮술 안주', tone: 'food' },
      { x: 45, y: 44, icon: '🍺', label: '낮술 시작', tone: 'drink' },
      { x: 62, y: 59, icon: '🍪', label: '간식 타임', tone: 'food' },
      { x: 75, y: 43, icon: '♥', label: '다시 잠들기 전 하트', tone: 'heart' },
    ],
    dialog: {
      kicker: 'DATE MEMORY UNLOCKED',
      title: '쓰레기처럼 살아보자!',
      body: '금요일에 연차를 내고 낮술을 시작했어요.\n마시고 잠들고, 일어나 다시 마시고, 밥 먹고 골골거리며 쉬었던 날.\n이상하게도, 둘에게는 가장 편안한 데이트였죠.',
    },
  },
];

const state = {
  screen: 'projects',
  sceneIndex: 0,
  collected: new Set(),
  playerX: 10,
  partnerX: 88,
  frame: 0,
  moving: false,
  moveDirection: 0,
  jumpY: 0,
  jumpVelocity: 0,
  elapsed: 0,
  startedAt: 0,
  lastTick: 0,
  dialogueOpen: false,
  memoryMode: 'gallery',
  activeFolder: '',
  lightboxPhotos: [],
  lightboxIndex: 0,
};

const $ = (selector) => document.querySelector(selector);
const projectSelectScreen = $('#projectSelectScreen');
const ksScreen = $('#ksScreen');
const startScreen = $('#startScreen');
const gameScreen = $('#gameScreen');
const clearScreen = $('#clearScreen');
const gameWorld = $('#gameWorld');
const player = $('#player');
const partner = $('#partner');
const playerImage = player.querySelector('.actor-image');
const partnerImage = partner.querySelector('.actor-image');
const collectibleLayer = $('#collectibleLayer');
const chapterModal = $('#chapterModal');
const memoryModal = $('#memoryModal');
const memoryContent = $('#memoryContent');
const photoLightbox = $('#photoLightbox');
const weddingInfoModal = $('#weddingInfoModal');

function showScreen(name) {
  [projectSelectScreen, ksScreen, startScreen, gameScreen, clearScreen].forEach((screen) => screen.classList.remove('active'));
  ({ projects: projectSelectScreen, ks: ksScreen, start: startScreen, game: gameScreen, clear: clearScreen }[name]).classList.add('active');
  state.screen = name;
}

function openProject(project) {
  const status = $('#projectStatus');
  if (project === 'yj') {
    status.textContent = '';
    showScreen('start');
    return;
  }
  status.textContent = '';
  showScreen('ks');
}

function startGame() {
  state.sceneIndex = 0;
  state.collected = new Set();
  state.playerX = 10;
  state.partnerX = 88;
  state.elapsed = 0;
  state.startedAt = performance.now();
  state.lastTick = performance.now();
  showScreen('game');
  loadScene(0);
  requestAnimationFrame(loop);
}

function loadScene(index) {
  const scene = scenes[index];
  state.sceneIndex = index;
  state.collected = new Set();
  state.playerX = scene.player.x;
  state.partnerX = scene.partner.x;
  state.moveDirection = 0;
  state.jumpY = 0;
  state.jumpVelocity = 0;
  gameWorld.style.backgroundImage = `url('${ASSET}${scene.bg}')`;
  $('#chapterNumber').textContent = scene.chapter;
  $('#chapterTitle').textContent = scene.title;
  $('#chapterStamp').textContent = `${scene.chapter}  /  MEMORY`;
  $('#worldSign').textContent = scene.sign;
  $('#objectiveText').textContent = scene.objective;
  $('#hintPill').textContent = scene.hint;
  partnerImage.src = `${ASSET}bride-frame-${scene.partner.frame}.png`;
  playerImage.src = `${ASSET}groom-frame-0.png`;
  $('#sleepBubble').classList.remove('visible');
  renderCollectibles(scene);
  updateHUD();
  renderActors();
}

function renderCollectibles(scene) {
  collectibleLayer.innerHTML = '';
  scene.items.forEach((item, index) => {
    const el = document.createElement('div');
    el.className = `collectible ${item.tone}`;
    el.dataset.index = String(index);
    el.title = item.label;
    el.textContent = item.icon;
    el.style.left = `${item.x}%`;
    el.style.top = `${item.y}%`;
    collectibleLayer.appendChild(el);
  });
}

function renderActors() {
  player.style.left = `${state.playerX}%`;
  partner.style.left = `${state.partnerX}%`;
  player.style.transform = `translateY(${-state.jumpY}px)`;
  const imageFrame = state.moving ? (Math.floor(state.elapsed * 9) % 3) + 1 : 0;
  playerImage.src = `${ASSET}groom-frame-${imageFrame}.png`;
}

function updateHUD() {
  const scene = scenes[state.sceneIndex];
  $('#collectionText').textContent = `${state.collected.size} / ${scene.total} collected`;
  document.querySelectorAll('.progress-dot').forEach((dot, index) => {
    dot.classList.toggle('active', index === state.sceneIndex);
    dot.classList.toggle('done', index < state.sceneIndex);
  });
  const seconds = Math.floor(state.elapsed);
  $('#timer').textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function triggerJump() {
  if (state.screen !== 'game' || state.jumpY > 0) return;
  state.jumpVelocity = 16;
}

function collectNearby() {
  const scene = scenes[state.sceneIndex];
  scene.items.forEach((item, index) => {
    if (state.collected.has(index)) return;
    if (Math.abs(state.playerX - item.x) < 5.8 && state.jumpY < 18) {
      state.collected.add(index);
      const itemEl = collectibleLayer.querySelector(`[data-index="${index}"]`);
      itemEl?.classList.add('collected');
      if (state.sceneIndex === 1 && state.collected.size === 3) $('#sleepBubble').classList.add('visible');
      $('#hintPill').textContent = `${item.label} 획득! ${scene.total - state.collected.size}개 남았어요`;
      updateHUD();
    }
  });
}

function tryApproach() {
  if (state.dialogueOpen) return;
  const scene = scenes[state.sceneIndex];
  if (state.collected.size < scene.total) return;
  if (Math.abs(state.playerX - state.partnerX) < 10) {
    state.moveDirection = 0;
    state.dialogueOpen = true;
    $('#dialogKicker').textContent = scene.dialog.kicker;
    $('#dialogTitle').textContent = scene.dialog.title;
    $('#dialogBody').textContent = scene.dialog.body;
    $('#dialogButton').textContent = state.sceneIndex === scenes.length - 1 ? 'GAME CLEAR ▶' : '다음 챕터 ▶';
    chapterModal.hidden = false;
  }
}

function advanceDialogue() {
  chapterModal.hidden = true;
  state.dialogueOpen = false;
  if (state.sceneIndex < scenes.length - 1) {
    loadScene(state.sceneIndex + 1);
    $('#hintPill').textContent = '새로운 추억이 시작됐어요!';
  } else {
    showScreen('clear');
  }
}

function setMove(direction, active) {
  if (active) state.moveDirection = direction;
  else if (state.moveDirection === direction) state.moveDirection = 0;
}

function handleKey(event) {
  if (state.screen !== 'game') return;
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') { event.preventDefault(); setMove(-1, true); }
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') { event.preventDefault(); setMove(1, true); }
  if (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowUp') { event.preventDefault(); triggerJump(); }
}

function releaseKey(event) {
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') setMove(-1, false);
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') setMove(1, false);
}

function loop(now) {
  if (state.screen !== 'game') return;
  const dt = Math.min((now - state.lastTick) / 1000, .05);
  state.lastTick = now;
  state.elapsed = (now - state.startedAt) / 1000;
  state.moving = state.moveDirection !== 0;
  if (state.moveDirection) state.playerX = Math.max(4, Math.min(93, state.playerX + state.moveDirection * dt * 23));
  if (state.jumpY > 0 || state.jumpVelocity > 0) {
    state.jumpY += state.jumpVelocity;
    state.jumpVelocity -= 0.75;
    if (state.jumpY <= 0) { state.jumpY = 0; state.jumpVelocity = 0; }
  }
  collectNearby();
  tryApproach();
  renderActors();
  updateHUD();
  requestAnimationFrame(loop);
}

function copyInvitation() {
  const message = '신관선 ♥ 이예지\n2027년 5월 22일 토요일 오후 2시 50분\n스타시티 웨딩홀\n우리의 러브스토리 게임을 플레이하고 초대장을 확인해주세요.';
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(message).then(() => {
      $('#copyStatus').textContent = '초대 문구를 복사했어요 ♥';
    }).catch(() => {
      $('#copyStatus').textContent = '복사할 문구: 신관선 ♥ 이예지 · 2027.05.22 14:50 · 스타시티 웨딩홀';
    });
  } else {
    $('#copyStatus').textContent = '복사할 문구: 신관선 ♥ 이예지 · 2027.05.22 14:50 · 스타시티 웨딩홀';
  }
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  }[character]));
}

function getLocalPhotos(mode) {
  try {
    const key = mode === 'gallery' ? LOCAL_GALLERY_KEY : LOCAL_GUEST_KEY;
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch (error) {
    return [];
  }
}

function setLocalPhotos(mode, photos) {
  const key = mode === 'gallery' ? LOCAL_GALLERY_KEY : LOCAL_GUEST_KEY;
  try {
    localStorage.setItem(key, JSON.stringify(photos.slice(0, 40)));
  } catch (error) {
    throw new Error('브라우저 저장 공간이 부족합니다. Supabase 연결 후 다시 시도해주세요.');
  }
}

function makeId() {
  return window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function localFileOriginMessage() {
  return '현재 index.html을 파일로 직접 열었습니다. Supabase 업로드는 http://localhost 방식으로 실행하거나 GitHub Pages에 올린 뒤 사용해주세요.';
}

function safeFileName(value) {
  // Supabase Storage object key는 한글/일부 특수문자를 거부할 수 있으므로
  // 실제 저장 경로에는 ASCII 파일명만 사용하고, 화면에는 original_name을 표시합니다.
  const extension = String(value).toLowerCase().match(/\.([a-z0-9]{1,10})$/)?.[1];
  const allowedExtensions = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'avif']);
  return `photo.${allowedExtensions.has(extension) ? extension : 'jpg'}`;
}

function fileToCompressedDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('사진을 읽지 못했습니다.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('사진 형식을 확인해주세요.'));
      image.onload = () => {
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', .78));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function normalisePhoto(row) {
  return {
    id: row.id || makeId(),
    mode: row.mode,
    folder_name: row.folder_name || '우리의 사진',
    original_name: row.original_name || 'memory.jpg',
    storage_path: row.storage_path || '',
    public_url: row.public_url,
    created_at: row.created_at || new Date().toISOString(),
  };
}

async function fetchPhotos(mode) {
  if (!supabaseClient) return getLocalPhotos(mode).map(normalisePhoto);
  if (window.location.protocol === 'file:') throw new Error(localFileOriginMessage());
  if (mode === 'gallery') return fetchGalleryPhotos();
  const { data, error } = await supabaseClient
    .from('shared_photos')
    .select('id, mode, folder_name, original_name, storage_path, public_url, created_at')
    .eq('mode', mode)
    .order('created_at', { ascending: false });
  if (error) throw error;
  const rows = data || [];
  if (mode !== 'guest' || !rows.length) return rows.map(normalisePhoto);

  // Storage에서 삭제된 파일은 DB에 URL이 남아 있어도 화면에 표시하지 않습니다.
  const { data: files, error: listError } = await supabaseClient.storage
    .from(SUPABASE_BUCKET)
    .list('guest', { limit: 1000, sortBy: { column: 'name', order: 'asc' } });
  if (listError) throw listError;
  const availablePaths = new Set(
    (files || [])
      .filter((file) => file.name && file.id)
      .map((file) => `guest/${file.name}`),
  );
  return rows.filter((row) => availablePaths.has(row.storage_path)).map(normalisePhoto);
}

async function fetchGalleryPhotos() {
  const { data, error } = await supabaseClient.storage
    .from(SUPABASE_BUCKET)
    .list('gallery', { limit: 100, sortBy: { column: 'name', order: 'asc' } });
  if (error) throw error;
  return (data || [])
    .filter((file) => file.name && file.id)
    .map((file) => normalisePhoto({
      id: file.id,
      mode: 'gallery',
      folder_name: '우리의 웨딩사진',
      original_name: file.name,
      public_url: supabaseClient.storage.from(SUPABASE_BUCKET).getPublicUrl(`gallery/${file.name}`).data.publicUrl,
      created_at: file.created_at,
    }));
}

async function savePhoto(file, mode, folderName) {
  if (!file.type.startsWith('image/')) throw new Error('이미지 파일만 올릴 수 있습니다.');
  if (file.size > 10 * 1024 * 1024) throw new Error('사진은 10MB 이하로 올려주세요.');
  const folder = String(folderName).trim().slice(0, 80);
  if (!folder) throw new Error('폴더 이름을 먼저 입력해주세요.');

  if (supabaseClient) {
    if (window.location.protocol === 'file:') throw new Error(localFileOriginMessage());
    // 폴더명과 원본 파일명은 DB에 보존하고, Storage 경로는 ASCII + UUID로 만듭니다.
    // 따라서 하객이 한글 파일명/폴더명을 사용해도 업로드 경로가 깨지지 않습니다.
    const path = `${mode}/${makeId()}-${safeFileName(file.name)}`;
    const { error: uploadError } = await supabaseClient.storage
      .from(SUPABASE_BUCKET)
      .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type });
    if (uploadError) throw uploadError;
    const { data: urlData } = supabaseClient.storage.from(SUPABASE_BUCKET).getPublicUrl(path);
    const { error: rowError } = await supabaseClient.from('shared_photos').insert({
      mode,
      folder_name: folder,
      original_name: file.name,
      storage_path: path,
      public_url: urlData.publicUrl,
    });
    if (rowError) {
      // DB 기록이 실패하면 Storage에만 남는 고아 파일이 생기지 않도록 즉시 되돌립니다.
      await supabaseClient.storage.from(SUPABASE_BUCKET).remove([path]);
      throw new Error(`사진 기록에 실패했습니다: ${rowError.message}`);
    }
    return;
  }

  const localPhoto = normalisePhoto({
    id: makeId(),
    mode,
    folder_name: folder,
    original_name: file.name,
    public_url: await fileToCompressedDataUrl(file),
    created_at: new Date().toISOString(),
  });
  const photos = getLocalPhotos(mode);
  setLocalPhotos(mode, [localPhoto, ...photos]);
}

function renderPhotoGrid(container, photos, emptyMessage) {
  container.innerHTML = '';
  if (!photos.length) {
    container.innerHTML = `<div class="empty-gallery">${emptyMessage}</div>`;
    return;
  }
  photos.forEach((photo, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'photo-tile';
    tile.title = photo.original_name;
    const image = document.createElement('img');
    image.src = photo.public_url;
    image.alt = photo.original_name;
    tile.appendChild(image);
    image.addEventListener('error', () => {
      tile.remove();
      if (!container.querySelector('.photo-tile')) {
        container.innerHTML = '<div class="empty-gallery">현재 표시할 사진이 없어요.<br />Storage의 파일과 DB 기록을 확인해주세요.</div>';
      }
    });
    tile.addEventListener('click', () => openLightbox(photos, index));
    container.appendChild(tile);
  });
}

function setMemoryStatus(message, isError = false) {
  const status = $('#memoryStatus');
  if (status) {
    status.textContent = message;
    status.style.color = isError ? '#f49aa0' : '';
  }
}

async function renderGalleryView() {
  memoryContent.innerHTML = `
    <p class="memory-note">신관선·예지의 웨딩사진을 모아둔 공간이에요. 사진을 누르면 크게 볼 수 있습니다.</p>
    <p id="memoryStatus" class="memory-status"></p>
    <div id="galleryGrid" class="photo-grid"></div>`;
  const grid = $('#galleryGrid');
  try {
    const photos = await fetchPhotos('gallery');
    renderPhotoGrid(grid, photos, '아직 웨딩사진이 없어요.<br />Supabase Storage의 gallery 폴더에 사진을 올려주세요.');
    if (!supabaseClient) setMemoryStatus('Supabase 연결 전 미리보기 모드입니다.');
  } catch (error) {
    renderPhotoGrid(grid, [], '웨딩사진을 불러오지 못했습니다. 잠시 후 다시 열어주세요.');
    setMemoryStatus(`갤러리를 불러오지 못했습니다: ${error.message}`, true);
  }
}

function groupGuestPhotos(photos) {
  return photos.reduce((groups, photo) => {
    const name = photo.folder_name || '이름 없는 폴더';
    groups[name] = groups[name] || [];
    groups[name].push(photo);
    return groups;
  }, {});
}

async function renderShareView() {
  memoryContent.innerHTML = `
    <p class="memory-note">결혼식 당일 찍은 사진을 자유롭게 올려주세요. 폴더 이름은 직접 정할 수 있어요.</p>
    <div class="share-toolbar">
      <input id="guestFolderInput" class="folder-input" type="text" maxlength="80" placeholder="폴더 이름 예: 예지 친구들" />
      <input id="guestPhotoInput" class="file-input" type="file" accept="image/*" multiple />
      <button id="guestUploadButton" class="mini-button" type="button">사진 올리기</button>
    </div>
    <p id="memoryStatus" class="memory-status"></p>
    <div id="folderList" class="folder-list"></div>
    <div id="guestGrid" class="photo-grid"></div>`;
  try {
    const photos = await fetchPhotos('guest');
    const groups = groupGuestPhotos(photos);
    const names = Object.keys(groups);
    if (!state.activeFolder || !groups[state.activeFolder]) state.activeFolder = names[0] || '';
    const folderList = $('#folderList');
    names.forEach((name) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `folder-chip${name === state.activeFolder ? ' active' : ''}`;
      button.innerHTML = `📁 ${escapeHtml(name)} <span>${groups[name].length}</span>`;
      button.addEventListener('click', () => {
        state.activeFolder = name;
        renderShareView();
      });
      folderList.appendChild(button);
    });
    renderPhotoGrid($('#guestGrid'), state.activeFolder ? groups[state.activeFolder] : [], names.length ? '폴더를 선택하면 사진이 보여요.' : '아직 전달된 사진이 없어요.<br />첫 번째 폴더를 만들어 사진을 올려보세요.');
    if (!supabaseClient) setMemoryStatus('현재 브라우저 미리보기 모드입니다. Supabase 연결 후 하객 간 공유가 활성화됩니다.');
  } catch (error) {
    renderPhotoGrid($('#guestGrid'), [], '사진을 불러오지 못했습니다.');
    setMemoryStatus(`사진을 불러오지 못했습니다: ${error.message}`, true);
  }
  $('#guestUploadButton').addEventListener('click', async () => {
    const folder = $('#guestFolderInput').value.trim();
    const files = [...$('#guestPhotoInput').files];
    if (!folder) return setMemoryStatus('폴더 이름을 먼저 입력해주세요.', true);
    if (!files.length) return setMemoryStatus('올릴 사진을 선택해주세요.', true);
    setMemoryStatus('사진을 올리는 중입니다…');
    try {
      for (const file of files) await savePhoto(file, 'guest', folder);
      state.activeFolder = folder;
      await renderShareView();
      setMemoryStatus(`${files.length}장의 사진을 “${folder}” 폴더에 추가했습니다 ♥`);
    } catch (error) {
      setMemoryStatus(error.message, true);
    }
  });
}

function openMemoryModal(mode) {
  state.memoryMode = mode;
  state.activeFolder = '';
  memoryModal.hidden = false;
  $('#memoryKicker').textContent = mode === 'gallery' ? 'MEMORY ALBUM' : 'SHARE THE HAPPINESS';
  $('#memoryTitle').textContent = mode === 'gallery' ? '행복 들춰보기' : '행복 전달하기';
  if (mode === 'gallery') renderGalleryView();
  else renderShareView();
}

function closeMemoryModal() {
  memoryModal.hidden = true;
  closeLightbox();
}

function renderLightboxPhoto() {
  const photos = state.lightboxPhotos;
  const photo = photos[state.lightboxIndex];
  if (!photo) return;
  $('#lightboxImage').src = photo.public_url;
  $('#lightboxImage').alt = photo.original_name || '확대된 추억 사진';
  $('#lightboxCaption').textContent = photo.original_name || '';
  const saveButton = $('#lightboxSaveButton');
  saveButton.href = photo.public_url;
  saveButton.download = photo.original_name || `memory-${state.lightboxIndex + 1}.jpg`;
  $('#lightboxCounter').textContent = photos.length > 1 ? `${state.lightboxIndex + 1} / ${photos.length}` : '';
  const hasNavigation = photos.length > 1;
  $('#lightboxPrevButton').hidden = !hasNavigation;
  $('#lightboxNextButton').hidden = !hasNavigation;
}

function openLightbox(photos, index) {
  state.lightboxPhotos = photos;
  state.lightboxIndex = index;
  photoLightbox.hidden = false;
  renderLightboxPhoto();
}

function moveLightbox(step) {
  if (state.lightboxPhotos.length < 2) return;
  const count = state.lightboxPhotos.length;
  state.lightboxIndex = (state.lightboxIndex + step + count) % count;
  renderLightboxPhoto();
}

function closeLightbox() {
  photoLightbox.hidden = true;
  $('#lightboxImage').removeAttribute('src');
  state.lightboxPhotos = [];
  state.lightboxIndex = 0;
}

function openWeddingInfo() {
  weddingInfoModal.hidden = false;
}

function closeWeddingInfo() {
  weddingInfoModal.hidden = true;
}

async function saveInviteImage(event) {
  if (!navigator.share || !navigator.canShare) return;
  try {
    const link = event.currentTarget;
    const response = await fetch(link.href);
    const blob = await response.blob();
    const file = new File([blob], link.download, { type: blob.type || 'image/jpeg' });
    if (!navigator.canShare({ files: [file] })) return;
    event.preventDefault();
    await navigator.share({ title: '신관선 ♥ 이예지 청첩장', files: [file] });
  } catch (error) {
    // 공유를 취소하거나 지원하지 않는 브라우저에서는 기본 다운로드 동작을 사용합니다.
  }
}

document.querySelectorAll('[data-project]').forEach((button) => {
  button.addEventListener('click', () => openProject(button.dataset.project));
});
$('#ksBackButton').addEventListener('click', () => showScreen('projects'));
$('#ksMusicButton').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const isOn = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!isOn));
  button.textContent = isOn ? '♪' : '♫';
  button.setAttribute('aria-label', isOn ? '배경 음악 준비 중' : '배경 음악은 아직 연결되지 않았습니다');
});
document.querySelectorAll('.ks-account-group-header').forEach((button) => {
  button.addEventListener('click', () => {
    const group = button.closest('.ks-account-group');
    const rows = group.querySelector('.ks-account-rows');
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    rows.hidden = isOpen;
    group.classList.toggle('is-collapsed', isOpen);
  });
});
$('#ksGuestbookButton').addEventListener('click', () => {
  $('#ksGuestbookButton').textContent = '방명록 기능을 준비하고 있어요';
});
$('#startButton').addEventListener('click', startGame);
$('#dialogButton').addEventListener('click', advanceDialogue);
$('#restartButton').addEventListener('click', startGame);
$('#copyButton').addEventListener('click', copyInvitation);
$('#galleryButton').addEventListener('click', () => openMemoryModal('gallery'));
$('#shareMemoryButton').addEventListener('click', () => openMemoryModal('guest'));
$('#memoryCloseButton').addEventListener('click', closeMemoryModal);
$('#lightboxCloseButton').addEventListener('click', closeLightbox);
$('#lightboxPrevButton').addEventListener('click', () => moveLightbox(-1));
$('#lightboxNextButton').addEventListener('click', () => moveLightbox(1));
document.querySelectorAll('.wedding-info-trigger').forEach((button) => button.addEventListener('click', openWeddingInfo));
$('#weddingInfoCloseButton').addEventListener('click', closeWeddingInfo);
document.querySelectorAll('[data-save-invite]').forEach((link) => link.addEventListener('click', saveInviteImage));
$('#lightboxSaveButton').addEventListener('click', saveInviteImage);
document.querySelectorAll('.invite-image-card img').forEach((image) => {
  image.addEventListener('error', () => {
    image.hidden = true;
    image.closest('.invite-image-card').classList.add('missing');
    image.closest('.invite-image-card').querySelector('.invite-image-missing').hidden = false;
  });
});
const inviteLightboxPhotos = [...document.querySelectorAll('.invite-image-card img')].map((image, index) => ({
  id: `invite-${index + 1}`,
  mode: 'invite',
  original_name: image.alt || `청첩장-${index + 1}.jpg`,
  public_url: image.src,
}));
document.querySelectorAll('.invite-image-card img').forEach((image, index) => {
  image.addEventListener('click', () => openLightbox(inviteLightboxPhotos, index));
});
memoryModal.addEventListener('click', (event) => { if (event.target === memoryModal) closeMemoryModal(); });
photoLightbox.addEventListener('click', (event) => { if (event.target === photoLightbox) closeLightbox(); });
weddingInfoModal.addEventListener('click', (event) => { if (event.target === weddingInfoModal) closeWeddingInfo(); });
window.addEventListener('keydown', (event) => {
  if (!photoLightbox.hidden && event.key === 'ArrowLeft') { event.preventDefault(); moveLightbox(-1); return; }
  if (!photoLightbox.hidden && event.key === 'ArrowRight') { event.preventDefault(); moveLightbox(1); return; }
  if (event.key === 'Escape') {
    if (!photoLightbox.hidden) closeLightbox();
    else if (!memoryModal.hidden) closeMemoryModal();
    else if (!weddingInfoModal.hidden) closeWeddingInfo();
  }
});
window.addEventListener('keydown', handleKey);
window.addEventListener('keyup', releaseKey);

document.querySelectorAll('[data-control]').forEach((button) => {
  const control = button.dataset.control;
  const direction = control === 'left' ? -1 : 1;
  const press = (event) => {
    event.preventDefault();
    if (control === 'action') triggerJump();
    else setMove(direction, true);
  };
  const release = (event) => {
    event.preventDefault();
    if (control !== 'action') setMove(direction, false);
  };
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('pointerleave', release);
});
