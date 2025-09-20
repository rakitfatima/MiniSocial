const STORAGE_KEY = 'miniSocial_posts_v3';
const THEME_KEY = 'miniSocial_theme_v3';
const currentUser = { id: 'u1', name: 'Fatima' };

const feedEl = document.getElementById('feed');
const publishBtn = document.getElementById('publishBtn');
const postContentEl = document.getElementById('postContent');
const postImageInput = document.getElementById('postImageInput');
const imagePreview = document.getElementById('imagePreview');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

let posts = loadPosts();
let imageDataForNextPost = null;

renderFeed();
restoreTheme();

postImageInput?.addEventListener('change', handleImageSelected);
publishBtn?.addEventListener('click', handlePublish);
themeToggle?.addEventListener('click', toggleTheme);

function loadPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch(e) { return []; }
}

function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function handleImageSelected(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    imageDataForNextPost = reader.result;
    imagePreview.src = imageDataForNextPost;
  };
  reader.readAsDataURL(file);
}

function handlePublish() {
  const content = postContentEl.value.trim();
  if (!content && !imageDataForNextPost) return alert('Écris quelque chose ou ajoute une image.');
  const post = {
    id: 'p'+Date.now(),
    authorId: currentUser.id,
    authorName: currentUser.name,
    content,
    imageData: imageDataForNextPost,
    createdAt: new Date().toISOString(),
    likedBy: [],
  };
  posts.unshift(post);
  savePosts();
  renderFeed();

  postContentEl.value = '';
  imageDataForNextPost = null;
  imagePreview.src = '';
  postImageInput.value = '';
}

function renderFeed() {
  feedEl.innerHTML = '';
  posts.forEach(post => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      ${post.imageData ? `<img src="${post.imageData}">` : `<img src="https://via.placeholder.com/80">`}
      <div class="post-body">
        <strong>${post.authorName}</strong> <small>${new Date(post.createdAt).toLocaleString()}</small>
        <p>${post.content || ''}</p>
        <div class="post-actions">
          <button onclick="likePost('${post.id}')"><i class="bi bi-hand-thumbs-up"></i> ${post.likedBy.length}</button>
          ${post.authorId === currentUser.id ? `
            <button onclick="editPost('${post.id}')"><i class="bi bi-pencil"></i></button>
            <button onclick="deletePost('${post.id}')"><i class="bi bi-trash"></i></button>
          `: ''}
        </div>
      </div>
    `;
    feedEl.appendChild(div);
  });
}

window.likePost = function(postId) {
  const post = posts.find(p=>p.id===postId);
  if(!post) return;
  const idx = post.likedBy.indexOf(currentUser.id);
  if(idx===-1) post.likedBy.push(currentUser.id);
  else post.likedBy.splice(idx,1);
  savePosts();
  renderFeed();
};

window.deletePost = function(postId) {
  posts = posts.filter(p=>p.id!==postId);
  savePosts();
  renderFeed();
};

window.editPost = function(postId) {
  const post = posts.find(p=>p.id===postId);
  if(!post) return;
  const newContent = prompt('Modifier votre post:', post.content);
  if(newContent!==null){
    post.content = newContent;
    savePosts();
    renderFeed();
  }
};

function toggleTheme() {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  themeIcon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
  localStorage.setItem(THEME_KEY, isDark?'dark':'light');
}

function restoreTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if(saved==='dark') document.body.classList.add('dark');
  themeIcon.className = saved==='dark'?'bi bi-sun-fill':'bi bi-moon-fill';
}
