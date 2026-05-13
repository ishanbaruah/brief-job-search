// Root — assemble all artboards into one DesignCanvas.

const { DesignCanvas, DCSection, DCArtboard, DCNote } = window;

const App = () => (
  <DesignCanvas projectTitle="Brief — daily job digest" subtitle="High-fidelity wireframe · v1 · neutral palette">
    <DCSection id="onboarding" title="01 · Onboarding" subtitle="Three-step setup. CV → preferences → location & delivery.">
      <DCArtboard id="onb-1" label="1 · Upload CV" width={880} height={640}><Onb1 /></DCArtboard>
      <DCArtboard id="onb-2" label="2 · Preferences" width={880} height={640}><Onb2 /></DCArtboard>
      <DCArtboard id="onb-3" label="3 · Location & digest" width={880} height={640}><Onb3 /></DCArtboard>
    </DCSection>

    <DCSection id="app" title="02 · App" subtitle="Jobs feed + detail view. The product after first run.">
      <DCArtboard id="feed" label="Jobs feed" width={1320} height={860}><Dashboard /></DCArtboard>
      <DCArtboard id="detail" label="Job detail" width={1320} height={860}><JobDetail /></DCArtboard>
    </DCSection>

    <DCSection id="settings" title="03 · Settings" subtitle="Sources, schedule, profile.">
      <DCArtboard id="settings" label="Settings · Sources" width={1320} height={860}><Settings /></DCArtboard>
    </DCSection>

    <DCSection id="email" title="04 · Morning digest" subtitle="The email itself — what lands in the user's inbox at 08:00.">
      <DCArtboard id="email" label="Daily digest email" width={640} height={900}><EmailDigest /></DCArtboard>
    </DCSection>
  </DesignCanvas>
);

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
