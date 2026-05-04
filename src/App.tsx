import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Settings, 
  Key, 
  Layout, 
  Bell, 
  Save, 
  RefreshCcw, 
  ShieldCheck,
  Menu,
  X,
  Database
} from "lucide-react";

interface AppSettings {
  geminiApiKey: string;
  footballDataApiKey: string;
  theme: string;
  notificationsEnabled: boolean;
  customOptions: Record<string, any>;
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("api");
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/settings");
      const data = await response.json();
      setSettings(data);
    } catch (error) {
      showMessage("Problem z ładowaniem ustawień", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (response.ok) {
        showMessage("Ustawienia zapisane pomyślnie!", "success");
      } else {
        throw new Error();
      }
    } catch (error) {
      showMessage("Wystąpił błąd podczas zapisywania", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const showMessage = (text: string, type: "success" | "error") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const updateSetting = (key: keyof AppSettings, value: any) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: value });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F5]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <RefreshCcw className="w-8 h-8 text-gray-400" />
        </motion.div>
      </div>
    );
  }

  const navItems = [
    { id: "api", label: "Klucze API", icon: Key },
    { id: "appearance", label: "Wygląd", icon: Layout },
    { id: "notifications", label: "Powiadomienia", icon: Bell },
    { id: "advanced", label: "Zaawansowane", icon: Database },
  ];

  return (
    <div className="min-h-screen flex bg-[#F5F5F5] font-sans selection:bg-blue-100">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-gray-200 bg-white p-6">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="p-2 bg-black rounded-lg">
            <Settings className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-semibold text-lg tracking-tight">Admin Panel</h1>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.id 
                  ? "bg-gray-100 text-black shadow-sm" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <item.icon className={`w-4 h-4 ${activeTab === item.id ? "text-blue-600" : ""}`} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto px-4 py-4 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            <span className="text-xs font-semibold text-gray-700">System Bezpieczny</span>
          </div>
          <p className="text-[10px] text-gray-500 leading-relaxed">
            Wszystkie zmiany są zapisywane w pliku konfiguracyjnym serwera.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-white border-bottom border-gray-200 md:hidden">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            <span className="font-semibold">Admin Panel</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 max-w-4xl w-full mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-1">
                {navItems.find(t => t.id === activeTab)?.label}
              </h2>
              <p className="text-gray-500 text-sm">Zarządzaj ustawieniami swojego motywu i aplikacji.</p>
            </div>
            
            <button 
              onClick={saveSettings}
              disabled={isSaving}
              className="btn-primary flex items-center justify-center gap-2 min-w-[140px]"
            >
              {isSaving ? (
                <RefreshCcw className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isSaving ? "Zapisywanie..." : "Zapisz zmiany"}
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="glass-panel p-8"
            >
              {activeTab === "api" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Google Gemini API Key</label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="password"
                        placeholder="Wklej swój klucz API Gemini..."
                        className="input-field pl-10 font-mono"
                        value={settings?.geminiApiKey || ""}
                        onChange={(e) => updateSetting("geminiApiKey", e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Football-Data.org API Key</label>
                    <div className="relative">
                      <Database className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                        type="password"
                        placeholder="Wklej swój klucz Football-Data.org..."
                        className="input-field pl-10 font-mono"
                        value={settings?.footballDataApiKey || ""}
                        onChange={(e) => updateSetting("footballDataApiKey", e.target.value)}
                      />
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Ten klucz jest niezbędny do pobierania wyników meczów i tabel. Dane są zapisywane trwale.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "appearance" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold mb-3">Motyw Panelu</label>
                    <div className="grid grid-cols-2 gap-4">
                      {["light", "dark"].map((t) => (
                        <button
                          key={t}
                          onClick={() => updateSetting("theme", t)}
                          className={`p-4 rounded-xl border-2 transition-all text-left ${
                            settings?.theme === t 
                              ? "border-blue-500 bg-blue-50/50" 
                              : "border-gray-100 hover:border-gray-300 bg-gray-50"
                          }`}
                        >
                          <div className="font-semibold capitalize mb-1">{t === "light" ? "Jasny" : "Ciemny"}</div>
                          <div className="text-xs text-gray-500">Dostosuj kolory interfejsu.</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div>
                      <div className="font-semibold text-sm">Powiadomienia Systemowe</div>
                      <div className="text-xs text-gray-500">Otrzymuj alerty o błędach zapisu.</div>
                    </div>
                    <button 
                      onClick={() => updateSetting("notificationsEnabled", !settings?.notificationsEnabled)}
                      className={`w-12 h-6 rounded-full transition-colors relative ${settings?.notificationsEnabled ? "bg-blue-600" : "bg-gray-300"}`}
                    >
                      <motion.div 
                        animate={{ x: settings?.notificationsEnabled ? 26 : 2 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "advanced" && (
                <div className="space-y-6">
                  <div className="p-4 border-2 border-dashed border-gray-200 rounded-xl text-center">
                    <Database className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                    <div className="font-medium text-sm text-gray-600">Opcje Zaawansowane</div>
                    <p className="text-xs text-gray-500 mt-1">
                      Tutaj pojawią się dodatkowe ustawienia konfiguracji motywu.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Notifications Toast */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`fixed bottom-6 right-6 px-6 py-3 rounded-2xl shadow-xl z-50 flex items-center gap-3 border ${
              message.type === "success" 
                ? "bg-white border-green-100 text-green-900" 
                : "bg-white border-red-100 text-red-900"
            }`}
          >
            <div className={`p-1.5 rounded-full ${message.type === "success" ? "bg-green-50" : "bg-red-50"}`}>
              {message.type === "success" ? <ShieldCheck className="w-4 h-4 text-green-600" /> : <X className="w-4 h-4 text-red-600" />}
            </div>
            <span className="text-sm font-medium">{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
