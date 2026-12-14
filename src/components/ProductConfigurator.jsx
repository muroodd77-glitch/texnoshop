import { useState, useMemo, useEffect } from 'react';
import {
  ShoppingCart,
  Zap,
  Check,
  Cpu,
  HardDrive,
  Palette,
  Sliders,
  AlertTriangle,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { triggerHaptic } from '../utils/telegram';

export default function ProductConfigurator({ product, compact = false, onBuyNow }) {
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const models = product?.variants?.models || [];
  const configs = product?.variants?.configs || [];
  const storages = product?.variants?.storages || [];
  const colors = product?.variants?.colors || [];

  const [selectedModelId, setSelectedModelId] = useState(models[0]?.id || '');
  const [selectedConfigId, setSelectedConfigId] = useState(configs[0]?.id || '');
  const [selectedStorageId, setSelectedStorageId] = useState(storages[0]?.id || '');
  const [selectedColorId, setSelectedColorId] = useState(colors[0]?.id || '');

  useEffect(() => {
    const nextModels = product?.variants?.models || [];
    const nextConfigs = product?.variants?.configs || [];
    const nextStorages = product?.variants?.storages || [];
    const nextColors = product?.variants?.colors || [];
    setSelectedModelId(nextModels[0]?.id || '');
    setSelectedConfigId(nextConfigs[0]?.id || '');
    setSelectedStorageId(nextStorages[0]?.id || '');
    setSelectedColorId(nextColors[0]?.id || '');
  }, [product?.id]);

  const activeModel = useMemo(
    () => models.find((m) => m.id === selectedModelId) || models[0],
    [models, selectedModelId]
  );

  const availableConfigs = useMemo(() => {
    if (!activeModel) return configs;
    return configs.map((c) => ({
      ...c,
      disabled: c.availableFor ? !c.availableFor.includes(activeModel.id) : false,
    }));
  }, [configs, activeModel]);

  const activeConfig = useMemo(() => {
    const found = availableConfigs.find((c) => c.id === selectedConfigId && !c.disabled);
    return found || availableConfigs.find((c) => !c.disabled) || configs[0];
  }, [availableConfigs, selectedConfigId, configs]);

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

  const extraPrice = (activeConfig?.addPrice || 0) + (activeStorage?.addPrice || 0);
  const finalPrice = (activeModel?.basePrice ?? product.price) + extraPrice;
  const finalOldPrice = activeModel?.oldBasePrice
    ? activeModel.oldBasePrice + extraPrice
    : product.oldPrice
    ? product.oldPrice + extraPrice
    : null;

  const discountPercent =
    finalOldPrice && finalOldPrice > finalPrice
      ? Math.round(((finalOldPrice - finalPrice) / finalOldPrice) * 100)
      : 0;

  const formatPrice = (val) => `${new Intl.NumberFormat('ru-RU').format(val)} ₽`;

  const handleModelSelect = (modelId) => {
    setSelectedModelId(modelId);
    triggerHaptic('light');
    const validStorage = storages.find(
      (s) => s.id === selectedStorageId && (!s.availableFor || s.availableFor.includes(modelId))
    );
    if (!validStorage) {
      const firstValid = storages.find((s) => !s.availableFor || s.availableFor.includes(modelId));
      if (firstValid) setSelectedStorageId(firstValid.id);
    }
    const validCfg = configs.find(
      (c) => c.id === selectedConfigId && (!c.availableFor || c.availableFor.includes(modelId))
    );
    if (!validCfg) {
      const firstCfg = configs.find((c) => !c.availableFor || c.availableFor.includes(modelId));
      if (firstCfg) setSelectedConfigId(firstCfg.id);
    }
  };

  const buildConfiguredItem = () => {
    const parts = [
      activeModel?.label,
      activeConfig?.label,
      activeStorage?.label,
      activeColor?.label,
    ].filter(Boolean);
    const variantLabel = parts.join(' • ');
    return {
      ...product,
      price: finalPrice,
      oldPrice: finalOldPrice,
      variantLabel,
      cartKey: `${product.id}-${variantLabel}`,
    };
  };

  const handleAddConfigured = (e) => {
    e?.stopPropagation?.();
    const configured = buildConfiguredItem();
    addToCart(configured);
    triggerHaptic('medium');
    addToast(`${product.name} (${configured.variantLabel}) добавлен в корзину`);
  };

  const handleBuyNowClick = (e) => {
    e?.stopPropagation?.();
    const configured = buildConfiguredItem();
    addToCart(configured);
    triggerHaptic('medium');
    if (onBuyNow) {
      onBuyNow(configured);
    } else {
      addToast(`${product.name} добавлен в корзину`);
    }
  };

  const isUnconfirmed =
    product.availabilityStatus === 'unconfirmed' || product.isConfirmed === false;

  return (
    <div className={`configurator ${compact ? 'configurator-compact' : ''}`}>
      {isUnconfirmed && (
        <div className="unconfirmed-notice">
          <AlertTriangle size={17} />
          <div>
            <strong>Предварительная позиция (не подтверждена):</strong> характеристики, цвета и
            ориентировочная стоимость носят ознакомительный характер до подтверждения поставок.
          </div>
        </div>
      )}

      {models.length > 0 && (
        <div className="config-group">
          <div className="config-label">
            <Cpu size={15} />
            <span>Модель / поколение:</span>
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
                {(m.screen || m.chip) && (
                  <span className="config-pill-sub">
                    {[m.screen, m.chip].filter(Boolean).join(' · ')}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {configs.length > 0 && (
        <div className="config-group">
          <div className="config-label">
            <Sliders size={15} />
            <span>Комплектация / ОЗУ:</span>
            <strong>{activeConfig?.label}</strong>
          </div>
          <div className="config-storage-row">
            {availableConfigs.map((c) => (
              <button
                type="button"
                key={c.id}
                disabled={c.disabled}
                className={`config-chip ${activeConfig?.id === c.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedConfigId(c.id);
                  triggerHaptic('light');
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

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

      <div className="config-bottom-price">
        <div className="config-price-box">
          <span className="config-price-caption">
            {isUnconfirmed ? 'Ориентировочная цена (демо):' : 'Стоимость комплектации (демо):'}
          </span>
          <div className="config-price-values">
            <span className="config-final-price">{formatPrice(finalPrice)}</span>
            {finalOldPrice && finalOldPrice > finalPrice && (
              <span className="config-old-price">{formatPrice(finalOldPrice)}</span>
            )}
            {discountPercent > 0 && (
              <span className="config-discount-pill">-{discountPercent}%</span>
            )}
          </div>
        </div>
        <div className="config-action-buttons">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleAddConfigured}
          >
            <ShoppingCart size={18} />
            {isUnconfirmed ? 'В предзаказ (демо)' : 'Добавить в корзину'}
          </button>
          {onBuyNow && (
            <button
              type="button"
              className="btn btn-dark"
              onClick={handleBuyNowClick}
            >
              <Zap size={17} />
              Купить сейчас
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
