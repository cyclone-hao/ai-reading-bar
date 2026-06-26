export default function ReaderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-screen h-screen bg-bg-deep overflow-hidden">
      {children}
    </div>
  );
}
