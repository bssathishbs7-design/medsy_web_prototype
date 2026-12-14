export default function LandingFrame({ src, title }) {
  return (
    <iframe
      title={title}
      src={src}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        border: 0,
        display: 'block',
      }}
    />
  );
}
