import React, { useState, useEffect, createContext, useContext } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// ===== ESLFLIX BANNER COMPONENT =====
const AdBanner = ({ advertiser, link, imgSrc, height = "90" }) => {
  return (
    <div className="bg-blue-50 border-t border-blue-200 py-4 mt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-sm text-gray-600 mb-2">
          Advertisement — Helping educators grow
        </p>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block"
        >
          <img
            src={imgSrc}
            alt={`${advertiser} Advertisement`}
            className="rounded mx-auto"
            style={{ height: `${height}px`, maxHeight: "100%", width: "auto" }}
          />
        </a>
      </div>
    </div>
  );
};

// ===== FIREBASE CONFIG =====
const firebaseConfig = {
  apiKey: "AIZaSyAKfIbYpHe7zgX85s24aKP15WyIRJQfhQE",
  authDomain: "online-teachers-a2618.firebaseapp.com",
  projectId: "online-teachers-a2618",
  storageBucket: "online-teachers-a2618.appspot.com",
  messagingSenderId: "755047092823",
  appId: "1:755047092823:web:7bbbe6fc195a54816c912",
  measurementId: "G-FSNH1VBH7X"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

// ===== AUTH CONTEXT =====
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signup = async (email, password, userType, isSupport = false) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", userCredential.user.uid), {
        email,
        userType,
        isSupport,
        approved: false,
        createdAt: new Date(),
        profile: {},
      });
      return userCredential;
    } catch (error) {
      throw error;
    }
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    return signOut(auth);
  };

  const value = {
    currentUser,
    signup,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// ===== HOOK FOR USE IN COMPONENTS =====
export const useAuth = () => {
  return useContext(AuthContext);
};

// ===== SIGNUP PAGE =====
const SignupPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState("teacher");
  const [isSupport, setIsSupport] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const { signup } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      await signup(email, password, userType, isSupport);
      setSuccess(true);
    } catch (err) {
      setError("Failed to create account: " + err.message);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow text-center">
        <h2 className="text-2xl font-bold mb-4">Almost There!</h2>
        <p className="text-gray-700 mb-6">
          Please check your email to verify your account, then log in to complete your profile.
        </p>
        <a
          href="/login"
          className="bg-blue-600 text-white px-6 py-3 rounded font-semibold hover:bg-blue-700"
        >
          Go to Login
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">Register</h2>
      {error && <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">I am registering as a:</label>
          <select
            value={userType}
            onChange={(e) => setUserType(e.target.value)}
            className="w-full p-3 border rounded"
          >
            <option value="teacher">Teacher</option>
            <option value="school">School</option>
            <option value="company">Company</option>
          </select>
        </div>

        {/* DISCREET SUPPORT PROGRAM CHECKBOX */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded">
          <label className="flex items-start">
            <input
              type="checkbox"
              checked={isSupport}
              onChange={(e) => setIsSupport(e.target.checked)}
              className="mt-1 mr-2"
            />
            <span className="text-sm text-gray-700">
              I am eligible for the Support Program (by invitation or financial need). 
              <br />
              <span className="text-xs text-gray-500">
                This grants free access to our platform. All requests are reviewed personally.
              </span>
            </span>
          </label>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 rounded font-semibold hover:bg-blue-700"
        >
          Create Account
        </button>
      </form>
      <AdBanner
  advertiser="ESLFlix"
  link="https://www.eslflix.com/"
  imgSrc="https://www.eslflix.com/lovable-uploads/ea39a58d-4b45-4ece-b183-c93260979871.png"
  height="120"
/>
    </div>
  );
};

// ===== LOGIN PAGE =====
const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      await login(email, password);
    } catch (err) {
      setError("Failed to log in: " + err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">Log In</h2>
      {error && <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border rounded"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 rounded font-semibold hover:bg-blue-700"
        >
          Log In
        </button>
      </form>
    </div>
  );
};

// ===== PROFILE DASHBOARD =====
const ProfileDashboard = () => {
  const { currentUser, logout } = useAuth();
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      if (currentUser) {
        const docSnap = await getDoc(doc(db, "users", currentUser.uid));
        if (docSnap.exists()) {
          const userData = docSnap.data();
          setProfile(userData.profile || {});
        }
        setLoading(false);
      }
    };
    loadProfile();
  }, [currentUser]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(
        doc(db, "users", currentUser.uid),
        { profile },
        { merge: true }
      );
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading your profile...</div>;
  }

  // Render different forms based on user type
  const renderProfileForm = () => {
    if (!currentUser) return null;

    const handleChange = (field, value) => {
      setProfile({ ...profile, [field]: value });
    };

    switch (profile.userType || "teacher") {
      case "teacher":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                value={profile.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Bio</label>
              <textarea
                value={profile.bio || ""}
                onChange={(e) => handleChange("bio", e.target.value)}
                className="w-full p-3 border rounded"
                rows="4"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Languages Taught</label>
              <input
                type="text"
                placeholder="e.g., English, Spanish, German"
                value={profile.languages || ""}
                onChange={(e) => handleChange("languages", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Subjects</label>
              <input
                type="text"
                placeholder="e.g., Business English, IELTS, Conversation"
                value={profile.subjects || ""}
                onChange={(e) => handleChange("subjects", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Teaching Mode</label>
              <select
                value={profile.mode || "online"}
                onChange={(e) => handleChange("mode", e.target.value)}
                className="w-full p-3 border rounded"
              >
                <option value="online">Online Only</option>
                <option value="inperson">In-Person Only</option>
                <option value="both">Both Online & In-Person</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Location (for in-person)</label>
              <input
                type="text"
                placeholder="City, Country"
                value={profile.location || ""}
                onChange={(e) => handleChange("location", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
          </div>
        );

      case "school":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">School Name</label>
              <input
                type="text"
                value={profile.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Description</label>
              <textarea
                value={profile.description || ""}
                onChange={(e) => handleChange("description", e.target.value)}
                className="w-full p-3 border rounded"
                rows="4"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Website</label>
              <input
                type="url"
                value={profile.website || ""}
                onChange={(e) => handleChange("website", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Programs Offered</label>
              <textarea
                placeholder="List your programs, courses, or accreditations"
                value={profile.programs || ""}
                onChange={(e) => handleChange("programs", e.target.value)}
                className="w-full p-3 border rounded"
                rows="3"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Location</label>
              <input
                type="text"
                placeholder="City, Country"
                value={profile.location || ""}
                onChange={(e) => handleChange("location", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
          </div>
        );

      case "company":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">Company Name</label>
              <input
                type="text"
                value={profile.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Services</label>
              <textarea
                placeholder="Describe your educational services or products"
                value={profile.services || ""}
                onChange={(e) => handleChange("services", e.target.value)}
                className="w-full p-3 border rounded"
                rows="4"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Target Audience</label>
              <input
                type="text"
                placeholder="e.g., Schools, Teachers, Students"
                value={profile.audience || ""}
                onChange={(e) => handleChange("audience", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Website</label>
              <input
                type="url"
                value={profile.website || ""}
                onChange={(e) => handleChange("website", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Contact Email</label>
              <input
                type="email"
                value={profile.contact || ""}
                onChange={(e) => handleChange("contact", e.target.value)}
                className="w-full p-3 border rounded"
              />
            </div>
          </div>
        );

      default:
        return <div>Select your user type during signup.</div>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <button
          onClick={logout}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
        >
          Sign Out
        </button>
      </div>

      {saved && (
        <div className="bg-green-100 text-green-700 p-3 mb-6 rounded">
          Profile saved successfully!
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow">
        {renderProfileForm()}
        <div className="mt-8">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 text-white px-6 py-3 rounded font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ===== ADMIN APPROVAL PAGE =====
const AdminApprovalPage = () => {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadApplicants = async () => {
      setLoading(true);
      const q = query(collection(db, "users"), where("isSupport", "==", true));
      const querySnapshot = await getDocs(q);
      const list = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setApplicants(list);
      setLoading(false);
    };
    loadApplicants();
  }, []);

  const handleApprove = async (userId) => {
    await setDoc(doc(db, "users", userId), { approved: true }, { merge: true });
    setApplicants(applicants.filter((app) => app.id !== userId));
  };

  if (loading) {
    return <div className="text-center py-12">Loading applicants...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Support Program Applicants</h1>
      {applicants.length === 0 ? (
        <div className="text-center py-12">No pending applicants.</div>
      ) : (
        <div className="space-y-4">
          {applicants.map((applicant) => (
            <div key={applicant.id} className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold">{applicant.email}</h3>
                  <p className="text-gray-600">User Type: {applicant.userType}</p>
                  <p className="text-sm text-gray-500">
                    Applied on: {applicant.createdAt?.toDate().toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleApprove(applicant.id)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Approve Access
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ===== MAIN APP WITH SIMPLE ROUTING =====
const App = () => {
  const [currentPage, setCurrentPage] = useState("home");
  const { currentUser } = useAuth();

  // Simulate routing
  const renderPage = () => {
    switch (currentPage) {
      case "signup":
        return <SignupPage />;
      case "login":
        return <LoginPage />;
      case "profile":
        return currentUser ? <ProfileDashboard /> : <LoginPage />;
      case "admin":
        return <AdminApprovalPage />;
      case "companies":
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h2 className="text-2xl font-bold mb-6">Company Directory</h2>
      <p className="text-gray-700 mb-8">Find educational service providers and institutions.</p>
      {/* Simulated company listings */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">Company 1</div>
        <div className="bg-white p-6 rounded-lg shadow">Company 2</div>
        <div className="bg-white p-6 rounded-lg shadow">Company 3</div>
      </div>

      {/* ESLFlix Banner */}
      <AdBanner
        advertiser="ESLFlix"
        link="https://www.eslflix.com/"
        imgSrc="https://www.eslflix.com/lovable-uploads/ea39a58d-4b45-4ece-b183-c93260979871.png"
        height="90"
      />
    </div>
  );  
      default:
        return (
          <div className="max-w-4xl mx-auto p-6 text-center">
            <h1 className="text-3xl font-bold mb-8">Welcome to Online-Teachers</h1>
            <div className="space-y-4">
              {!currentUser ? (
                <>
                  <button
                    onClick={() => setCurrentPage("signup")}
                    className="bg-blue-600 text-white px-6 py-3 rounded font-semibold hover:bg-blue-700"
                  >
                    Register as Teacher/School/Company
                  </button>
                  <div className="text-gray-500">or</div>
                  <button
                    onClick={() => setCurrentPage("login")}
                    className="bg-gray-200 text-gray-700 px-6 py-3 rounded font-semibold hover:bg-gray-300"
                  >
                    Log In
                  </button>
                </>
              ) : (
                <>
                  <p className="text-lg">Welcome back, {currentUser.email}!</p>
                  <button
                    onClick={() => setCurrentPage("profile")}
                    className="bg-blue-600 text-white px-6 py-3 rounded font-semibold hover:bg-blue-700 mt-4"
                  >
                    Go to My Profile
                  </button>
                  {currentUser.email === "YOUR_ADMIN_EMAIL" && (
                    <button
                      onClick={() => setCurrentPage("admin")}
                      className="bg-purple-600 text-white px-6 py-3 rounded font-semibold hover:bg-purple-700 mt-4 ml-4"
                    >
                      Admin Panel
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        );
    }
  };
{/* ESLFlix Banner on Teacher Search Page */}
<AdBanner
  advertiser="ESLFlix"
  link="https://www.eslflix.com/"
  imgSrc="https://www.eslflix.com/lovable-uploads/ea39a58d-4b45-4ece-b183-c93260979871.png"
  height="90"
/>
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="text-2xl font-bold text-gray-900 flex items-center">
                <img src="/logo.png" alt="Online-Teachers" className="h-12 mr-3" />
                Online-Teachers
              </div>
              <nav className="hidden md:flex space-x-8">
                <button onClick={() => setCurrentPage("home")} className="text-gray-700 hover:text-blue-600">
                  Home
                </button>
                <a
                  href="https://blog.online-english-teachers.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-700 hover:text-blue-600"
                >
                  Blog
                </a>
                {currentUser ? (
                  <button
                    onClick={() => setCurrentPage("profile")}
                    className="text-gray-700 hover:text-blue-600"
                  >
                    My Profile
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentPage("login")}
                    className="text-gray-700 hover:text-blue-600"
                  >
                    Log In
                  </button>
                )}
               <button
  onClick={() => setCurrentPage("companies")}
  className="text-gray-700 hover:text-blue-600"
>
  Companies
</button> 
              </nav>
            </div>
          </div>
        </header>

        <main className="py-12">
          {renderPage()}
        </main>

        <footer className="bg-gray-900 text-white py-12 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-gray-400">
                © 2025 Online-Teachers. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </AuthProvider>
  );
};

export default App;