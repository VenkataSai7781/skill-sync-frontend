// ============================================
// FIREBASE CONFIGURATION
// ============================================
const firebaseConfig = {
  apiKey: "AIzaSyD2yu_mDXP7T65eF_gV424Pmox7oSrafh8",
  authDomain: "skill-sync-285ef.firebaseapp.com",
  projectId: "skill-sync-285ef",
  storageBucket: "skill-sync-285ef.firebasestorage.app",
  messagingSenderId: "87094028807",
  appId: "1:87094028807:web:849151a9c8254441f418a2",
  measurementId: "G-76QZ40SD0L"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();

// ============================================
// BACKEND API URL - PRODUCTION
// ============================================
const API_URL = 'https://skill-sync-backend-o5lw.onrender.com/api';

let currentUser = null;

// Helper to get Firebase token
async function getToken() {
    const user = auth.currentUser;
    if (!user) throw new Error('Not authenticated');
    return await user.getIdToken();
}

// ============================================
// CHECK AUTHENTICATION
// ============================================
let authInitialized = false;
auth.onAuthStateChanged((user) => {
    if (user) {
        currentUser = user;
        console.log('✅ User authenticated:', user.phoneNumber || user.email || user.uid);
        loadConnections();
    } else {
        // Only redirect if this is not the first call (auth initialized)
        if (authInitialized) {
            console.log('❌ No user, redirecting to login');
            window.location.href = 'login.html';
        }
    }
    authInitialized = true;
});

// ============================================
// LOAD CONNECTIONS FROM MONGODB
// ============================================
async function loadConnections() {
    try {
        console.log('📥 Loading connections...');
        const token = await getToken();
        const response = await fetch(`${API_URL}/connections`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        console.log('📊 Connections data:', data);
        
        if (data.success) {
            const connectionsGrid = document.getElementById('connections-grid');
            const noConnections = document.getElementById('no-connections');
            const connectionsCount = document.getElementById('connections-count');
            
            connectionsCount.textContent = data.count || 0;
            
            if (!data.connections || data.connections.length === 0) {
                connectionsGrid.innerHTML = '';
                noConnections.classList.remove('hidden');
                console.log('📭 No connections found');
                return;
            }
            
            noConnections.classList.add('hidden');
            connectionsGrid.innerHTML = '';
            
            console.log(`📋 Found ${data.connections.length} connections`);
            data.connections.forEach((connection) => {
                createConnectionCard(connection, connectionsGrid);
            });
        } else {
            console.error('❌ API returned error:', data.error);
        }
    } catch (error) {
        console.error('❌ Error loading connections:', error);
    }
}

// ============================================
// CREATE CONNECTION CARD
// ============================================
function createConnectionCard(connection, container) {
    const card = document.createElement('div');
    card.className = 'connection-card bg-white rounded-xl p-5 shadow-sm';
    
    const photoUrl = connection.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(connection.name || 'User')}&background=6366F1&color=fff`;
    const skills = connection.skills || [];
    const displaySkills = skills.slice(0, 3);
    
    const contact = connection.contactInfo || {};
    const socialLinks = connection.socialLinks || {};
    
    card.innerHTML = `
        <div class="flex items-start gap-4 mb-4">
            <img src="${photoUrl}" alt="${connection.name}" class="w-16 h-16 rounded-xl object-cover border-2 border-green-200">
            <div class="flex-1">
                <div class="flex items-start justify-between">
                    <div>
                        <h3 class="text-lg font-bold text-gray-900">${connection.name || 'User'}</h3>
                        <p class="text-sm text-gray-500">${connection.institution || 'Student'}</p>
                    </div>
                    <span class="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                        <i class="fas fa-check-circle mr-1"></i>Connected
                    </span>
                </div>
            </div>
        </div>
        
        ${connection.bio ? `<p class="text-sm text-gray-600 mb-3 line-clamp-2">${connection.bio}</p>` : ''}
        
        <div class="flex flex-wrap gap-2 mb-4">
            ${displaySkills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            ${skills.length > 3 ? `<span class="skill-tag">+${skills.length - 3} more</span>` : ''}
        </div>
        
        <div class="border-t border-gray-100 pt-4 mb-4">
            <p class="text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wide">Contact Information</p>
            <div class="space-y-2">
                ${connection.email ? `
                    <a href="mailto:${connection.email}" class="contact-link">
                        <i class="fas fa-envelope text-red-600"></i>
                        <span class="text-sm text-gray-700 flex-1">${connection.email}</span>
                        <i class="fas fa-external-link-alt text-gray-400 text-xs"></i>
                    </a>
                ` : ''}
                
                ${connection.phoneNumber ? `
                    <a href="tel:${connection.phoneNumber}" class="contact-link">
                        <i class="fas fa-phone text-blue-600"></i>
                        <span class="text-sm text-gray-700 flex-1">${connection.phoneNumber}</span>
                        <i class="fas fa-external-link-alt text-gray-400 text-xs"></i>
                    </a>
                ` : ''}
                
                ${contact.whatsappNumber ? `
                    <a href="https://wa.me/${contact.whatsappNumber.replace(/[^0-9]/g, '')}" target="_blank" class="contact-link">
                        <i class="fab fa-whatsapp text-green-600"></i>
                        <span class="text-sm text-gray-700 flex-1">WhatsApp</span>
                        <i class="fas fa-external-link-alt text-gray-400 text-xs"></i>
                    </a>
                ` : ''}
                
                ${contact.discordId ? `
                    <div class="contact-link">
                        <i class="fab fa-discord text-indigo-600"></i>
                        <span class="text-sm text-gray-700 flex-1">${contact.discordId}</span>
                    </div>
                ` : ''}
                
                ${socialLinks.linkedin ? `
                    <a href="${socialLinks.linkedin}" target="_blank" class="contact-link">
                        <i class="fab fa-linkedin text-blue-700"></i>
                        <span class="text-sm text-gray-700 flex-1">LinkedIn</span>
                        <i class="fas fa-external-link-alt text-gray-400 text-xs"></i>
                    </a>
                ` : ''}
                
                ${socialLinks.github ? `
                    <a href="${socialLinks.github}" target="_blank" class="contact-link">
                        <i class="fab fa-github text-gray-800"></i>
                        <span class="text-sm text-gray-700 flex-1">GitHub</span>
                        <i class="fas fa-external-link-alt text-gray-400 text-xs"></i>
                    </a>
                ` : ''}
            </div>
        </div>
        
        <a href="profile-view.html?id=${connection._id}" class="block w-full text-center px-4 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-all text-sm">
            <i class="fas fa-eye mr-2"></i>View Full Profile
        </a>
    `;
    
    container.appendChild(card);
}

console.log('✅ Connections page loaded');
console.log('🔗 Backend API:', API_URL);
