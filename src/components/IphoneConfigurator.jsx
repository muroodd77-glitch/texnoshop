import { useState, useMemo } from 'react';
import { ShoppingCart, Check, Cpu, HardDrive, Palette } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { triggerHaptic } from '../utils/telegram';

export default function IphoneConfigurator({ product, compact = false }) {
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const models = product.variants?.models || [];
  const storages = product.variants?.storages || [];
  const colors = product.variants?.colors || [];

  const [selectedModelId, setSelectedModelId] = useState(models[models.length > 2 ? 2 : 0]?.id || '');
  const [selectedStorageId, setSelectedStorageId] = useState(storages[1]?.id || storages[0]?.id || '');
  const [selectedColorId, setSelectedColorId] = useState(colors[0]?.id || '');

  const activeModel = useMemo(
    () => models.find((m) => m.id === selectedModelId) || models[0],
    [models, selectedModelId]
  );

  const availableStorages = useMemo(() => {
    if (!activeModel) return storages;
    return storages.map((s) => ({
      ...s,
      disabled: s.availableFor ? !s.availableFor.includes(activeModel.id) : false,
    }));
  }, [storages, activeModel]);

  const activeStorage = useMemo(() => {
    const found = availableStorages.find((s) => s.id === selectedStorageId && !s.disabled);
    return found || availableStorages.find((s) => !s.disabled) || storages[0];
  }, [availableStorages, selectedStorageId, storages]);

  const activeColor = useMemo(
    () => colors.find((c) => c.id === selectedColorId) || colors[0],
    [colors, selectedColorId]
  );

  const finalPrice = (activeModel?.basePrice || product.price) + (activeStorage?.addPrice || 0);
  const finalOldPrice = activeModel?.oldBasePrice
    ? activeModel.oldBasePrice + (activeStorage?.addPrice || 0)
    : product.oldPrice;

  const discountPercent = finalOldPrice
    ? Math.round(((finalOldPrice - finalPrice) / finalOldPrice) * 100)
    : 0;

  const formatPrice = (val) => `${new Intl.NumberFormat('ru-RU').format(val)} ₽`;

  const handleModelSelect = (modelId) => {
    setSelectedModelId(modelId);
    triggerHaptic('light');
    const valid = storages.find(
      (s) => s.id === selectedStorageId && (!s.availableFor || s.availableFor.includes(modelId))
    );
    if (!valid) {
      const firstValid = storages.find((s) => !s.availableFor || s.availableFor.includes(modelId));
      if (firstValid) setSelectedStorageId(firstValid.id);
    }
  };

  const handleAddConfigured = (e) => {
    e?.stopPropagation?.();
    const parts = [activeModel?.label, activeStorage?.label, activeColor?.label].filter(Boolean);
    const variantLabel = parts.join(' • ');
    addToCart({
      ...product,
      price: finalPrice,
      oldPrice: finalOldPrice,
      variantLabel,
      cartKey: `${product.id}-${variantLabel}`,
    });
    triggerHaptic('medium');
    addToast(`${product.name} (${variantLabel}) добавлен в корзину`);
  };

  return (
    <div className={`configurator ${compact ? 'configurator-compact' : ''}`}>
      {/* Выбор точной модели */}
      {models.length > 0 && (
        <div className="config-group">
          <div className="config-label">
            <Cpu size={15} />
            <span>Выберите модель:</span>
            <strong>{activeModel?.label}</strong>
          </div>
          <div className="config-options-grid">
            {models.map((m) => (
              <button
                type="button"
                key={m.id}
                className={`config-pill ${activeModel?.id === m.id ? 'active' : ''}`}
                onClick={() => handleModelSelect(m.id)}
              >
                <span className="config-pill-title">{m.label}</span>
                {m.screen && <span className="config-pill-sub">{m.screen} · {m.chip}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Выбор объёма памяти */}
      {storages.length > 0 && (
        <div className="config-group">
          <div className="config-label">
            <HardDrive size={15} />
            <span>Объём памяти:</span>
            <strong>{activeStorage?.label}</strong>
          </div>
          <div className="config-storage-row">
            {availableStorages.map((s) => (
              <button
                type="button"
                key={s.id}
                disabled={s.disabled}
                className={`config-chip ${activeStorage?.id === s.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedStorageId(s.id);
                  triggerHaptic('light');
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Выбор цвета */}
      {colors.length > 0 && (
        <div className="config-group">
          <div className="config-label">
            <Palette size={15} />
            <span>Цвет:</span>
            <strong>{activeColor?.label}</strong>
          </div>
          <div className="config-colors-row">
            {colors.map((c) => (
              <button
                type="button"
                key={c.id}
                title={c.label}
                className={`color-swatch ${activeColor?.id === c.id ? 'active' : ''}`}
                style={{ '--swatch-color': c.hex }}
                onClick={() => {
                  setSelectedColorId(c.id);
                  triggerHaptic('light');
                }}
              >
                {activeColor?.id === c.id && <Check size={13} />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Динамическая цена снизу */}
      <div className="config-bottom-price">
        <div className="config-price-box">
          <span className="config-price-caption">Итоговая цена конфигурации:</span>
          <div className="config-price-values">
            <span className="config-final-price">{formatPrice(finalPrice)}</span>
            {finalOldPrice && (
              <span className="config-old-price">{formatPrice(finalOldPrice)}</span>
            )}
            {discountPercent > 0 && (
              <span className="config-discount-pill">-{discountPercent}%</span>
            )}
          </div>
        </div>
        <button type="button" className="btn btn-primary btn-lg config-buy-btn" onClick={handleAddConfigured}>
          <ShoppingCart size={19} />
          В корзину
        </button>
      </div>
    </div>
  );
}
