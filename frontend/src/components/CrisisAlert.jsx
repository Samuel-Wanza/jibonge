export const CrisisAlert = () => (
  <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 animate-fade-in">
    <div className="flex items-start gap-3">
      <span className="text-red-500 text-lg mt-0.5">⚠</span>
      <div>
        <p className="text-red-800 font-medium text-sm mb-2">
          You're not alone — help is available right now
        </p>
        <div className="space-y-1">
          <p className="text-red-700 text-xs font-medium">Crisis Resources (Kenya):</p>
          <a href="tel:0800723253" className="block text-red-600 text-xs hover:underline">
            📞 Befrienders Kenya: 0800 723 253 (Free, 24/7)
          </a>
          <a href="tel:0900620800" className="block text-red-600 text-xs hover:underline">
            📞 Niskize Helpline: 0900 620 800
          </a>
          <a href="tel:+254202726300" className="block text-red-600 text-xs hover:underline">
            🏥 KNH Psych Unit: +254 20 2726300
          </a>
        </div>
      </div>
    </div>
  </div>
)
