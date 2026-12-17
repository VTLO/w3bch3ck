import { ReactNode, useEffect, useRef } from 'react';
import { attachFx, FxKind, FX_NAMES } from 'components/fx/engine';

interface Props {
  kind: FxKind;
  img: 'radar' | 'network' | 'shield' | 'speed' | 'privacy';
  className?: string;
  style?: React.CSSProperties;
  opacity?: number;
  label?: boolean;
  id?: string;
  children?: ReactNode;
}

/** A section whose background image is split into tiles/strips animated by scroll position. */
const FxScene = ({ kind, img, className, style, opacity = .6, label = true, id, children }: Props) => {
  const el = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current || !layer.current) return;
    return attachFx(el.current, layer.current, kind, img);
  }, [kind, img]);
  return (
    <section ref={el} id={id} className={`fx-scene ${className || ''}`} style={style} data-fx={kind}>
      <div className="fxl" ref={layer} aria-hidden="true" style={{ opacity }} />
      <div className="shade" aria-hidden="true" />
      <div className="fx-content">{children}</div>
      {label && <span className="fxn">FX — {FX_NAMES[kind]}</span>}
    </section>
  );
};

export default FxScene;
