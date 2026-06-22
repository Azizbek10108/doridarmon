'use client';
import { useState, useEffect, useRef } from 'react';
import { pharmacyApi, medicineApi, categoryApi } from '@/lib/api';
import toast from 'react-hot-toast';

const NEW_MED_EMPTY = {
  nameUz:'', nameRu:'', barcode:'', description:'', composition:'',
  usageInstructions:'', dosage:'', ageRestrictions:'', whoCanTake:'',
  contraindications:'', foodInteractions:'', sideEffects:'', interactions:'',
  storageConditions:'', manufacturer:'', categoryId:''
};

const FIELDS = [
  ['description','Tavsifi (qaysi kasallikka)'],
  ['composition','Tarkibi'],
  ['usageInstructions','Qo\'llanilishi'],
  ['dosage','Dozasi (yoshga qarab)'],
  ['ageRestrictions','Yosh cheklovlari'],
  ['whoCanTake','Kimlar ichishi mumkin'],
  ['contraindications','Kimlar ichmsligi kerak'],
  ['foodInteractions','Ovqat bilan munosabati'],
  ['sideEffects','Yon ta\'sirlari'],
  ['interactions','Boshqa dorilar bilan ta\'siri'],
  ['storageConditions','Saqlash sharoiti'],
  ['manufacturer','Ishlab chiqaruvchi'],
];

export default function InventoryPage() {
  const [pharmacies, setPharmacies] = useState([]);
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [invLoading, setInvLoading] = useState(false);

  // Modal va tab
  const [modal, setModal] = useState(false);
  const [tab, setTab] = useState('existing'); // existing | new

  // --- Tab 1: mavjud dori tanlash ---
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');

  // --- Tab 2: yangi dori yaratish ---
  const [cats, setCats] = useState([]);
  const [newMed, setNewMed] = useState(NEW_MED_EMPTY);
  const [aiName, setAiName] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [newPrice, setNewPrice] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    pharmacyApi.getMy()
      .then(r => {
        const list = r.data.data || [];
        setPharmacies(list);
        if (list.length > 0) selectPharmacy(list[0]);
      })
      .finally(() => setLoading(false));
    categoryApi.getAll().then(r => setCats(r.data.data || [])).catch(() => {});
  }, []);

  const selectPharmacy = async (p) => {
    setSelectedPharmacy(p);
    setInvLoading(true);
    try {
      const r = await pharmacyApi.getInventory(p.id);
      setInventory(r.data.data || []);
    } catch { toast.error('Inventar yuklanmadi'); }
    finally { setInvLoading(false); }
  };

  const resetModal = () => {
    setTab('existing');
    setSearch(''); setSearchResults([]); setSelectedMedicine(null);
    setPrice(''); setQuantity('');
    setNewMed(NEW_MED_EMPTY); setAiName('');
    setNewPrice(''); setNewQuantity('');
    setImgFile(null); setImgPreview(null);
  };

  const openModal = () => { resetModal(); setModal(true); };

  // ===== Tab 1: mavjud dori =====
  const handleSearch = async (q) => {
    setSearch(q);
    if (!q.trim()) { setSearchResults([]); return; }
    try {
      const r = await medicineApi.search(q);
      setSearchResults((r.data.data.content || []).slice(0, 6));
    } catch {}
  };

  const handleAddExisting = async () => {
    if (!selectedMedicine) return toast.error('Dori tanlang');
    setSaving(true);
    try {
      await pharmacyApi.addMedicine(selectedPharmacy.id, {
        medicineId: selectedMedicine.id,
        price: price ? parseFloat(price) : null,
        quantity: quantity ? parseInt(quantity) : 0,
        isAvailable: true,
      });
      toast.success('Dori qo\'shildi');
      setModal(false);
      selectPharmacy(selectedPharmacy);
    } catch { toast.error('Xatolik yuz berdi'); }
    finally { setSaving(false); }
  };

  // ===== Tab 2: yangi dori =====
  const handleAi = async () => {
    if (!aiName.trim()) return toast.error('Dori nomini kiriting');
    setAiLoading(true);
    try {
      const r = await medicineApi.aiSearch(aiName);
      const d = r.data.data;
      setNewMed(f => ({
        ...f,
        nameUz: d.nameUz || aiName, nameRu: d.nameRu || '',
        description: d.description || '', composition: d.composition || '',
        usageInstructions: d.usageInstructions || '', dosage: d.dosage || '',
        ageRestrictions: d.ageRestrictions || '', whoCanTake: d.whoCanTake || '',
        contraindications: d.contraindications || '', foodInteractions: d.foodInteractions || '',
        sideEffects: d.sideEffects || '', interactions: d.interactions || '',
        storageConditions: d.storageConditions || '', manufacturer: d.manufacturer || '',
      }));
      // Kategoriya avtomatik
      if (d.nameUz && cats.length > 0) {
        const name = d.nameUz.toLowerCase();
        const matched = cats.find(c => name.includes(c.nameUz.toLowerCase()));
        if (matched) setNewMed(f => ({ ...f, categoryId: String(matched.id) }));
      }
      toast.success('✅ AI ma\'lumotni to\'ldirdi');
    } catch { toast.error('AI ma\'lumot topa olmadi'); }
    finally { setAiLoading(false); }
  };

  const handleImgSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImgFile(file);
    setImgPreview(URL.createObjectURL(file));
  };

  const handleCreateAndAdd = async (e) => {
    e.preventDefault();
    if (!newMed.nameUz.trim()) return toast.error('Dori nomini kiriting');
    setSaving(true);
    try {
      // 1. Yangi dori yaratamiz
      const data = { ...newMed, categoryId: newMed.categoryId || null };
      const res = await medicineApi.create(data);
      const medicineId = res.data.data?.id;

      // 2. Rasm bo'lsa yuklaymiz
      if (imgFile && medicineId) {
        await medicineApi.uploadImage(medicineId, imgFile);
      }

      // 3. Dorixonaga bog'laymiz
      await pharmacyApi.addMedicine(selectedPharmacy.id, {
        medicineId,
        price: newPrice ? parseFloat(newPrice) : null,
        quantity: newQuantity ? parseInt(newQuantity) : 0,
        isAvailable: true,
      });

      toast.success('✅ Yangi dori yaratildi va qo\'shildi!');
      setModal(false);
      selectPharmacy(selectedPharmacy);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xatolik yuz berdi');
    } finally { setSaving(false); }
  };

  const handleRemove = async (medicineId) => {
    if (!confirm('Bu dorini inventardan o\'chirmoqchimisiz?')) return;
    try {
      await pharmacyApi.removeMedicine(selectedPharmacy.id, medicineId);
      toast.success('O\'chirildi');
      selectPharmacy(selectedPharmacy);
    } catch { toast.error('Xatolik'); }
  };

  const handleQuickUpdate = async (item, field, value) => {
    try {
      await pharmacyApi.addMedicine(selectedPharmacy.id, {
        medicineId: item.medicineId,
        price: field === 'price' ? (parseFloat(value) || 0) : item.price,
        quantity: field === 'quantity' ? (parseInt(value) || 0) : item.quantity,
        isAvailable: field === 'isAvailable' ? value : item.isAvailable,
      });
      selectPharmacy(selectedPharmacy);
    } catch { toast.error('Yangilashda xatolik'); }
  };

  if (loading) return (
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 animate-pulse h-16" />
      ))}
    </div>
  );

  if (pharmacies.length === 0) return (
    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
      <p className="text-4xl mb-3">🏪</p>
      <p className="font-semibold text-gray-700">Avval dorixona qo'shing</p>
      <a href="/pharmacy" className="text-emerald-600 text-sm mt-2 inline-block">→ Dorixona qo'shish</a>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dorilar zaxirasi</h1>
          <p className="text-sm text-gray-400 mt-0.5">Dorixonangizdagi dorilarni boshqaring</p>
        </div>
        <button onClick={openModal} disabled={!selectedPharmacy}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors">
          + Dori qo'shish
        </button>
      </div>

      {pharmacies.length > 1 && (
        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {pharmacies.map(p => (
            <button key={p.id} onClick={() => selectPharmacy(p)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedPharmacy?.id === p.id ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
              }`}>
              🏪 {p.name}
            </button>
          ))}
        </div>
      )}

      {invLoading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 animate-pulse h-16" />
          ))}
        </div>
      ) : inventory.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <p className="text-4xl mb-3">💊</p>
          <p className="font-semibold text-gray-700">Dorilar yo'q</p>
          <p className="text-sm text-gray-400 mt-1 mb-4">Birinchi dorini qo'shing</p>
          <button onClick={openModal}
            className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl">
            + Dori qo'shish
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                {['Dori', 'Narx (so\'m)', 'Miqdor', 'Holat', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {inventory.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {item.medicineImageUrl
                          ? <img src={item.medicineImageUrl} alt="" className="w-full h-full object-cover" />
                          : <span className="text-sm">💊</span>}
                      </div>
                      <span className="font-medium text-gray-900 text-sm">{item.medicineName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <input type="number" defaultValue={item.price || ''}
                      onBlur={e => handleQuickUpdate(item, 'price', e.target.value)}
                      className="w-24 px-2 py-1 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </td>
                  <td className="px-4 py-3">
                    <input type="number" defaultValue={item.quantity || 0}
                      onBlur={e => handleQuickUpdate(item, 'quantity', e.target.value)}
                      className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleQuickUpdate(item, 'isAvailable', !item.isAvailable)}
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        item.isAvailable ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                      }`}>
                      {item.isAvailable ? '● Mavjud' : '○ Tugagan'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleRemove(item.medicineId)}
                      className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== MODAL ===== */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <h2 className="font-semibold text-gray-900">+ Dori qo'shish</h2>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">✕</button>
            </div>

            {/* Tabs */}
            <div className="px-6 pt-4">
              <div className="flex bg-gray-100 rounded-xl p-1">
                <button onClick={() => setTab('existing')}
                  className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                    tab === 'existing' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'
                  }`}>
                  🔍 Mavjuddan tanlash
                </button>
                <button onClick={() => setTab('new')}
                  className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                    tab === 'new' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'
                  }`}>
                  ✨ Yangi dori yaratish
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* ===== TAB 1: Mavjud dori ===== */}
              {tab === 'existing' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-2">Dori qidirish *</label>
                    <input value={search} onChange={e => handleSearch(e.target.value)}
                      placeholder="Dori nomini kiriting..."
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />

                    {searchResults.length > 0 && (
                      <div className="mt-2 border border-gray-200 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                        {searchResults.map(m => (
                          <button key={m.id} onClick={() => {
                            setSelectedMedicine(m); setSearch(m.nameUz); setSearchResults([]);
                          }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-emerald-50 text-left border-b border-gray-100 last:border-0">
                            <span>💊</span>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{m.nameUz}</p>
                              {m.nameRu && <p className="text-xs text-gray-400">{m.nameRu}</p>}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {selectedMedicine && (
                      <div className="mt-2 flex items-center gap-2 bg-emerald-50 px-3 py-2 rounded-xl">
                        <span className="text-emerald-500">✓</span>
                        <span className="text-sm font-medium text-emerald-700">{selectedMedicine.nameUz}</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Narx (so'm)</label>
                      <input type="number" value={price} onChange={e => setPrice(e.target.value)}
                        placeholder="15000"
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Miqdor</label>
                      <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)}
                        placeholder="50"
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button onClick={() => setModal(false)}
                      className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm hover:bg-gray-50">
                      Bekor
                    </button>
                    <button onClick={handleAddExisting} disabled={saving}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium">
                      {saving ? '⏳ Saqlanmoqda...' : '+ Qo\'shish'}
                    </button>
                  </div>
                </div>
              )}

              {/* ===== TAB 2: Yangi dori yaratish ===== */}
              {tab === 'new' && (
                <form onSubmit={handleCreateAndAdd} className="space-y-4">
                  {/* Rasm */}
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-sm font-semibold text-gray-700 mb-3">📷 Dori surati</p>
                    <div className="flex items-center gap-4">
                      <div onClick={() => fileRef.current?.click()}
                        className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 bg-white flex items-center justify-center cursor-pointer hover:border-emerald-400 transition-colors flex-shrink-0 overflow-hidden">
                        {imgPreview
                          ? <img src={imgPreview} alt="preview" className="w-full h-full object-cover" />
                          : <span className="text-2xl">📷</span>}
                      </div>
                      <button type="button" onClick={() => fileRef.current?.click()}
                        className="px-3 py-2 bg-white border border-gray-200 hover:border-emerald-400 text-sm rounded-xl transition-colors">
                        📁 Rasm tanlash
                      </button>
                    </div>
                    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp"
                      onChange={handleImgSelect} className="hidden" />
                  </div>

                  {/* AI to'ldirish */}
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border border-purple-100">
                    <p className="text-sm font-semibold text-purple-800 mb-1">🤖 AI bilan to'ldirish</p>
                    <p className="text-xs text-purple-600 mb-2">Dori nomini kiriting — AI barcha maydonlarni to'ldiradi</p>
                    <div className="flex gap-2">
                      <input placeholder="Masalan: Amoksitsillin 500mg"
                        value={aiName} onChange={e => setAiName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAi())}
                        className="flex-1 px-3 py-2 text-sm border border-purple-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-purple-400" />
                      <button type="button" onClick={handleAi} disabled={aiLoading}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm rounded-xl whitespace-nowrap">
                        {aiLoading ? '⏳' : '✨ To\'ldirish'}
                      </button>
                    </div>
                  </div>

                  {/* Asosiy maydonlar */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Nomi (o'zbek) *</label>
                      <input required value={newMed.nameUz}
                        onChange={e => setNewMed({...newMed, nameUz: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Nomi (ruscha)</label>
                      <input value={newMed.nameRu}
                        onChange={e => setNewMed({...newMed, nameRu: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Barcode</label>
                      <input value={newMed.barcode}
                        onChange={e => setNewMed({...newMed, barcode: e.target.value})}
                        placeholder="Ixtiyoriy"
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Kategoriya</label>
                      <select value={newMed.categoryId}
                        onChange={e => setNewMed({...newMed, categoryId: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="">Tanlang...</option>
                        {cats.map(c => <option key={c.id} value={c.id}>{c.icon} {c.nameUz}</option>)}
                      </select>
                    </div>
                  </div>

                  {FIELDS.map(([key, label]) => (
                    <div key={key}>
                      <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
                      <textarea value={newMed[key]}
                        onChange={e => setNewMed({...newMed, [key]: e.target.value})}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
                    </div>
                  ))}

                  {/* Dorixonadagi narx/miqdor */}
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                    <p className="text-xs font-semibold text-emerald-700 mb-2">🏪 Dorixonadagi ma'lumot</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-gray-600 block mb-1">Narx (so'm)</label>
                        <input type="number" value={newPrice} onChange={e => setNewPrice(e.target.value)}
                          placeholder="15000"
                          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 block mb-1">Miqdor</label>
                        <input type="number" value={newQuantity} onChange={e => setNewQuantity(e.target.value)}
                          placeholder="50"
                          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => setModal(false)}
                      className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm hover:bg-gray-50">
                      Bekor qilish
                    </button>
                    <button type="submit" disabled={saving}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium">
                      {saving ? '⏳ Yaratilmoqda...' : '+ Yaratish va qo\'shish'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
