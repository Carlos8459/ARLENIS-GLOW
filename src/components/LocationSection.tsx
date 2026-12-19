import React, { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { Check, Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { STUDIO_LOCATION, WHATSAPP_DISPLAY, WHATSAPP_FULL_NI } from '../data/gallery';
import {
  BlossomAccent,
  FloralCornerIllustration,
} from './PastelIllustrations';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

function isAppleMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

const StudioMarker: React.FC<{ openMapUrl: string }> = ({ openMapUrl }) => {
  const [infoOpen, setInfoOpen] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth >= 640 : true)
  );
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={STUDIO_LOCATION.coordinates}
        onClick={() => setInfoOpen((prev) => !prev)}
        title={`${STUDIO_LOCATION.placeName} — ${STUDIO_LOCATION.reference}`}
      >
        <Pin
          background="#D1738B"
          borderColor="#8C3D53"
          glyphColor="#FFFFFF"
          scale={1.2}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={220}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-0.5 text-left text-[#4A2B36]">
            <p className="font-semibold text-xs sm:text-sm leading-tight">
              Arlenis Glow · {STUDIO_LOCATION.placeName}
            </p>
            <p className="mt-0.5 text-[11px] sm:text-xs leading-snug text-[#76535F]">
              {STUDIO_LOCATION.reference}
            </p>
            <a
              href={openMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#B85A74] hover:underline"
            >
              <span>Abrir ruta</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const LocationSection: React.FC = () => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const isApple = isAppleMobileDevice();
  const { lat, lng } = STUDIO_LOCATION.coordinates;
  const openMapUrl = isApple
    ? `https://maps.apple.com/?q=${encodeURIComponent(
        STUDIO_LOCATION.placeName
      )}&ll=${lat},${lng}`
    : STUDIO_LOCATION.mapsUrl;
  const directionsUrl = isApple
    ? `https://maps.apple.com/?daddr=${lat},${lng}&q=${encodeURIComponent(
        STUDIO_LOCATION.placeName
      )}`
    : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const fullAddressText = `${STUDIO_LOCATION.placeName}, ${STUDIO_LOCATION.reference}`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${fullAddressText} — ${openMapUrl}`);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section id="ubicacion" className="relative py-8 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="relative overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem] border border-[#F1D2DC] bg-white/95 p-4 sm:p-8 lg:p-10 shadow-[0_20px_50px_-30px_rgba(184,90,116,0.22)]">
          <FloralCornerIllustration className="pointer-events-none absolute -right-8 -top-8 hidden sm:block h-40 w-40 opacity-50" />

          <div className="relative z-10 grid gap-4 sm:gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            {/* Heading (shown first on mobile & desktop left column) */}
            <div className="min-w-0 lg:col-span-5 lg:space-y-5">
              <div>
                <p className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#B85A74]">
                  <BlossomAccent className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>Ubicación de las clases</span>
                </p>
                <h2
                  className="mt-1 font-display text-2xl sm:text-4xl font-semibold tracking-tight leading-tight text-[#4A2B36]"
                  style={{ textWrap: 'balance' }}
                >
                  ¿Dónde nos encontramos?
                </h2>
                <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-[15px] leading-relaxed text-[#76535F]">
                  Ubícanos fácilmente en el mapa o abre la ruta directa desde tu celular.
                </p>
              </div>

              {/* Desktop Address Card (hidden on mobile so map sits right beneath heading) */}
              <div className="hidden lg:block rounded-[1.5rem] border border-[#F2D5DF] bg-[#FFF8FA] p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE6ED] text-[#B85A74]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#8C6874]">
                      Punto de referencia exacto
                    </p>
                    <h3 className="mt-0.5 font-display text-xl font-semibold text-[#4A2B36]">
                      {STUDIO_LOCATION.placeName}
                    </h3>
                    <p className="mt-1 text-sm font-medium leading-snug text-[#63424D]">
                      {STUDIO_LOCATION.reference}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2.5 xl:flex-row">
                  <a
                    href={openMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D1738B] px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(209,115,139,0.6)] transition-colors hover:bg-[#BD5C75]"
                  >
                    <Navigation className="h-4 w-4 shrink-0" />
                    <span>{isApple ? 'Abrir en Apple Maps' : 'Abrir en Google Maps'}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex w-full xl:w-auto items-center justify-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-4 py-3 text-sm font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF2F6] shrink-0"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>Copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 shrink-0 text-[#B85A74]" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#8C6874]">
                  ¿Te perdiste en camino?{' '}
                  <a
                    href={`https://wa.me/${WHATSAPP_FULL_NI}?text=${encodeURIComponent(
                      'Hola Arlenis Glow, voy en camino a la clase y necesito ayuda para ubicarme.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#B85A74] underline-offset-2 hover:underline tabular-nums whitespace-nowrap"
                  >
                    WhatsApp {WHATSAPP_DISPLAY}
                  </a>
                  {' · '}
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#5C3A46] underline-offset-2 hover:underline whitespace-nowrap"
                  >
                    Ver ruta
                  </a>
                </p>
              </div>
            </div>

            {/* Interactive Google Maps Preview */}
            <div className="min-w-0 lg:col-span-7">
              <div className="overflow-hidden rounded-[1.25rem] sm:rounded-[1.75rem] border border-[#EED3DC] bg-[#FFF5F8] p-1 sm:p-2 shadow-sm">
                <div className="relative h-[240px] sm:h-[330px] lg:h-[380px] w-full overflow-hidden rounded-[1rem] sm:rounded-[1.35rem]">
                  {MAPS_API_KEY ? (
                    <APIProvider
                      apiKey={MAPS_API_KEY}
                      language="es"
                      region="NI"
                      libraries={['marker']}
                    >
                      <GoogleMap
                        mapId="DEMO_MAP_ID"
                        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                        defaultCenter={STUDIO_LOCATION.coordinates}
                        defaultZoom={16}
                        gestureHandling="cooperative"
                        mapTypeControl={false}
                        streetViewControl={false}
                        fullscreenControl={true}
                        className="h-full w-full"
                      >
                        <StudioMarker openMapUrl={openMapUrl} />
                      </GoogleMap>
                    </APIProvider>
                  ) : (
                    <iframe
                      title={`Mapa de ubicación — ${STUDIO_LOCATION.placeName}`}
                      src={`https://maps.google.com/maps?q=${STUDIO_LOCATION.coordinates.lat},${STUDIO_LOCATION.coordinates.lng}&z=17&hl=es&output=embed`}
                      loading="lazy"
                      allowFullScreen
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-full w-full border-0"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Mobile & Tablet Compact Address Card (right below map) */}
            <div className="min-w-0 lg:hidden rounded-[1.25rem] border border-[#F2D5DF] bg-[#FFF8FA] p-3.5 sm:p-5">
              <div className="flex items-start gap-2.5 sm:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCE6ED] text-[#B85A74]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-[#8C6874]">
                    Punto de referencia
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-semibold leading-snug text-[#4A2B36]">
                    {STUDIO_LOCATION.placeName}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm font-medium leading-snug text-[#63424D]">
                    {STUDIO_LOCATION.reference}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={openMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[#D1738B] px-2.5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(209,115,139,0.6)] transition-colors hover:bg-[#BD5C75]"
                >
                  <Navigation className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Abrir mapa</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-2.5 py-2.5 text-xs font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF2F6]"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span className="truncate">Copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                      <span className="truncate">Copiar</span>
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[#8C6874] text-center">
                <span>¿Ayuda para llegar?</span>
                <a
                  href={`https://wa.me/${WHATSAPP_FULL_NI}?text=${encodeURIComponent(
                    'Hola Arlenis Glow, voy en camino a la clase y necesito ayuda para ubicarme.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#B85A74] underline-offset-2 hover:underline tabular-nums whitespace-nowrap"
                >
                  WhatsApp {WHATSAPP_DISPLAY}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#5C3A46] underline-offset-2 hover:underline whitespace-nowrap"
                >
                  Ver ruta
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
