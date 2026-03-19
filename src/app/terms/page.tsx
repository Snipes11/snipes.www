"use client";

import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { Typography } from "@material-tailwind/react";

export default function TermsPage() {
  return (
    <div className="bg-primary text-white min-h-screen">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Typography variant="h1" className="text-3xl sm:text-4xl font-bold mb-3 sm:mb-4" style={{ color: '#5EC222' }}>
          Terms and Conditions
        </Typography>
        
        <Typography className="text-xs sm:text-sm text-gray-400 mb-6 sm:mb-8">
          Last Updated: January 30, 2026
        </Typography>

        <div className="space-y-6 sm:space-y-8 text-white/80 leading-relaxed">
          <section>
            <Typography className="text-sm sm:text-base">
              Welcome to Tickerbooster.com. These Terms and Conditions ("Terms") govern your use of the website located at Tickerbooster.com (the "Site") and any related services provided by Jungle Labs ("Company," "we," "us," or "our").
            </Typography>
            <Typography className="text-sm sm:text-base mt-4">
              By accessing or using our Site, you agree to be bound by these Terms. If you disagree with any part of the terms, then you may not access the Service.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-white mb-2 sm:mb-3">
              1. Acceptance of Terms
            </Typography>
            <Typography className="text-sm sm:text-base">
              By creating an account, making a purchase, or simply browsing the Site, you represent that you are at least 18 years of age and legally capable of entering into binding contracts.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-white mb-2 sm:mb-3">
              2. Nature of Services
            </Typography>
            <Typography className="text-sm sm:text-base mb-3">
              Tickerbooster.com provides market analysis tools, social sentiment tracking for financial assets, and marketing services for cryptocurrency tokens.
            </Typography>
            <Typography className="text-sm sm:text-base font-semibold mb-2">
              Standard Service Disclaimer:
            </Typography>
            <Typography className="text-sm sm:text-base">
              We reserve the right to withdraw or amend our Service, and any service or material we provide on the Site, in our sole discretion without notice. We will not be liable if for any reason all or any part of the Site is unavailable at any time or for any period.
            </Typography>
          </section>

          <section className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 sm:p-6">
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-red-400 mb-2 sm:mb-3">
              3. IMPORTANT FINANCIAL DISCLAIMER
            </Typography>
            <Typography className="text-sm sm:text-base font-semibold mb-3">
              Please read this section carefully.
            </Typography>
            <Typography className="text-base mb-3">
              Tickerbooster.com and Jungle Labs are not registered investment advisors, broker-dealers, or financial analysts.
            </Typography>
            <div className="space-y-3">
              <div>
                <Typography className="text-base font-semibold">No Financial Advice:</Typography>
                <Typography className="text-base">
                  The information, software, data, and content provided on Tickerbooster.com are for informational and entertainment purposes only. Nothing on this Site constitutes a recommendation to buy, sell, or hold any security, cryptocurrency, or other financial product.
                </Typography>
              </div>
              <div>
                <Typography className="text-base font-semibold">Risk of Loss:</Typography>
                <Typography className="text-base">
                  Trading and investing involve a high level of risk. You should not make any financial decisions based solely on the information provided by Tickerbooster.com. You are solely responsible for your own investment research and decisions.
                </Typography>
              </div>
              <div>
                <Typography className="text-base font-semibold">Accuracy of Data:</Typography>
                <Typography className="text-base">
                  While we strive to provide accurate data, we cannot guarantee the real-time accuracy, completeness, or reliability of any market data or content displayed on the Site.
                </Typography>
              </div>
            </div>
          </section>

          <section>
            <Typography variant="h2" className="text-2xl font-semibold text-white mb-3">
              4. User Accounts
            </Typography>
            <Typography className="text-base mb-3">
              To access certain features of the Site, you may be required to register for an account.
            </Typography>
            <div className="space-y-3">
              <div>
                <Typography className="text-base font-semibold">Security:</Typography>
                <Typography className="text-base">
                  You are responsible for safeguarding the password that you use to access the Service and for any activities or actions under your password.
                </Typography>
              </div>
              <div>
                <Typography className="text-base font-semibold">Accuracy:</Typography>
                <Typography className="text-base">
                  You agree to provide accurate, current, and complete information during the registration process.
                </Typography>
              </div>
              <div>
                <Typography className="text-base font-semibold">Termination:</Typography>
                <Typography className="text-base">
                  We reserve the right to disable any user name, password, or other identifier, whether chosen by you or provided by us, at any time in our sole discretion if, in our opinion, you have violated any provision of these Terms.
                </Typography>
              </div>
            </div>
          </section>

          <section>
            <Typography variant="h2" className="text-2xl font-semibold text-white mb-3">
              5. Intellectual Property Rights
            </Typography>
            <Typography className="text-base mb-3">
              The Site and its original content, features, and functionality (including but not limited to all information, software, text, displays, images, video, and audio, and the design, selection, and arrangement thereof) are owned by Jungle Labs, its licensors, or other providers of such material and are protected by copyright, trademark, patent, trade secret, and other intellectual property or proprietary rights laws.
            </Typography>
            <Typography className="text-base">
              You may not reproduce, distribute, modify, create derivative works of, publicly display, publicly perform, republish, download, store, or transmit any of the material on our Site.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-2xl font-semibold text-white mb-3">
              6. Prohibited Uses
            </Typography>
            <Typography className="text-base mb-3">
              You may use the Site only for lawful purposes. You agree not to use the Site:
            </Typography>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li className="text-base">In any way that violates any applicable federal, state, local, or international law.</li>
              <li className="text-base">To exploit, harm, or attempt to exploit or harm minors in any way.</li>
              <li className="text-base">To send, knowingly receive, upload, download, use, or re-use any material that does not comply with these Terms.</li>
              <li className="text-base">To transmit, or procure the sending of, any advertising or promotional material, including any "junk mail," "chain letter," "spam," or any other similar solicitation.</li>
              <li className="text-base">To attempt to gain unauthorized access to, interfere with, damage, or disrupt any parts of the Site or the server on which the Site is stored.</li>
            </ul>
          </section>

          <section>
            <Typography variant="h2" className="text-2xl font-semibold text-white mb-3">
              7. Payments and Refunds
            </Typography>
            <div className="space-y-3">
              <div>
                <Typography className="text-base font-semibold">Billing:</Typography>
                <Typography className="text-base">
                  If you purchase a subscription or service, you agree to pay the fees associated with your selection.
                </Typography>
              </div>
              <div>
                <Typography className="text-base font-semibold">Refunds:</Typography>
                <Typography className="text-base">
                  No refunds given.
                </Typography>
              </div>
              <div>
                <Typography className="text-base font-semibold">Price Changes:</Typography>
                <Typography className="text-base">
                  Jungle Labs reserves the right to adjust pricing for our service or any components thereof in any manner and at any time as we may determine in our sole and absolute discretion.
                </Typography>
              </div>
            </div>
          </section>

          <section className="bg-yellow-900/20 border border-yellow-500/50 rounded-lg p-6">
            <Typography variant="h2" className="text-2xl font-semibold text-yellow-400 mb-3">
              8. Limitation of Liability
            </Typography>
            <Typography className="text-base">
              TO THE FULLEST EXTENT PERMITTED BY LAW, IN NO EVENT SHALL JUNGLE LABS, ITS AFFILIATES, DIRECTORS, EMPLOYEES, OR AGENTS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING WITHOUT LIMITATION, LOSS OF PROFITS, DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES, RESULTING FROM (I) YOUR ACCESS TO OR USE OF OR INABILITY TO ACCESS OR USE THE SERVICE; (II) ANY CONDUCT OR CONTENT OF ANY THIRD PARTY ON THE SERVICE; (III) ANY CONTENT OBTAINED FROM THE SERVICE; AND (IV) UNAUTHORIZED ACCESS, USE, OR ALTERATION OF YOUR TRANSMISSIONS OR CONTENT.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-2xl font-semibold text-white mb-3">
              9. Indemnification
            </Typography>
            <Typography className="text-base">
              You agree to defend, indemnify, and hold harmless Jungle Labs and its licensee and licensors, and their employees, contractors, agents, officers, and directors, from and against any and all claims, damages, obligations, losses, liabilities, costs or debt, and expenses (including but not limited to attorney's fees), resulting from or arising out of a) your use and access of the Service, or b) a breach of these Terms.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-2xl font-semibold text-white mb-3">
              10. Governing Law
            </Typography>
            <Typography className="text-base">
              These Terms shall be governed and construed in accordance with the laws of United States, without regard to its conflict of law provisions.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-2xl font-semibold text-white mb-3">
              11. Changes to Terms
            </Typography>
            <Typography className="text-base">
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. By continuing to access or use our Service after those revisions become effective, you agree to be bound by the revised terms.
            </Typography>
          </section>

          <section className="rounded-lg p-6" style={{ backgroundColor: 'rgba(0, 56, 223, 0.1)', border: '1px solid rgba(0, 56, 223, 0.3)' }}>
            <Typography variant="h2" className="text-2xl font-semibold mb-3" style={{ color: '#5EC222' }}>
              12. Contact Us
            </Typography>
            <Typography className="text-base">
              If you have any questions about these Terms, please contact us through our official communication channels listed in the footer.
            </Typography>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-700 text-center">
          <Typography className="text-sm text-gray-500">
            By using Tickerbooster.com, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.
          </Typography>
        </div>
      </main>

      <Footer />
    </div>
  );
}
