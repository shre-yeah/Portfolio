import Modal from "./Modal.jsx";
import { OperatingSystemPanel } from "./SkillsWall.jsx";

// Content for "click the computer" — the Operating System stat bars,
// presented as a hologram projected up from the monitor.
export default function HolographModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="holograph-os-heading"
      panelClassName="max-w-2xl"
    >
      <div
        className="relative overflow-hidden rounded-2xl border border-accentCyan/30 bg-bgSecondary/95 px-6 py-9 md:px-10 md:py-10"
        style={{
          boxShadow:
            "0 0 40px rgba(120,230,247,0.25), inset 0 0 60px rgba(120,230,247,0.06)",
        }}
      >
        <span
          className="scanline-sweep pointer-events-none absolute inset-x-0 top-0 h-px bg-accentCyan/70"
          aria-hidden="true"
        />
        <OperatingSystemPanel headingId="holograph-os-heading" />
      </div>
    </Modal>
  );
}
