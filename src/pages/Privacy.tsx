import { LegalSection, LegalShell } from "../components/LegalShell";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function Privacy() {
  useDocumentTitle(
    "Privacy Policy — Pufferblow",
    "What the Pufferblow website collects, and what it does not.",
  );

  return (
    <LegalShell title="Privacy Policy" updated="2026-12-31">
      <p>
        This policy covers <strong>this website only</strong>. It does not cover any
        Pufferblow server you join: each instance is run by its own operator and has its own
        data policy.
      </p>

      <LegalSection title="What this site collects">
        <p>
          This site is a set of static pages. We do not run analytics scripts, set advertising
          cookies, or build behavioral profiles. Standard web server access logs may briefly
          record IP addresses and user-agent strings for operational and abuse-prevention
          purposes.
        </p>
      </LegalSection>

      <LegalSection title="Third-party requests your browser makes">
        <p>
          None. The fonts and drawings are all served from this site, and what you type into the app
          screens on the home page stays in your browser. Links
          to GitHub open only when you follow them, and GitHub has its own privacy policy.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          This site does not set cookies. (An individual Pufferblow server you sign into keeps its
          own sign-in data, which is scoped to that instance, not to this site.)
        </p>
      </LegalSection>

      <LegalSection title="Your instance data">
        <p>
          Anything you do inside a Pufferblow instance — messages, channels, accounts, voice
          calls — is stored on that instance and governed by that operator's policy. The
          Pufferblow project does not host instances, does not have access to instance data, and
          is not a data processor for anyone else's instance.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>
          If this policy changes in a meaningful way, the “Last updated” date above will reflect
          it. Substantive changes will also be noted in the project repository.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about this policy: open an issue on the project repository or use the contact
          path documented there.
        </p>
      </LegalSection>
    </LegalShell>
  );
}
