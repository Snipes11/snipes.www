"use client";

import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { Typography } from "@material-tailwind/react";

export default function PrivacyPage() {
  return (
    <div className="bg-primary text-white min-h-screen">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Typography variant="h1" className="text-3xl sm:text-4xl font-bold mb-3 sm:mb-4" style={{ color: '#5EC222' }}>
          Privacy Policy
        </Typography>
        
        <Typography className="text-xs sm:text-sm text-gray-400 mb-6 sm:mb-8">
          Last Updated: January 30, 2026
        </Typography>

        <div className="space-y-6 sm:space-y-8 text-white/80 leading-relaxed">
          <section>
            <Typography className="text-sm sm:text-base">
              Jungle Labs ("Company," "we," "us," or "our") operates the website Tickerbooster.com (the "Site"). We are committed to protecting your personal information and your right to privacy.
            </Typography>
            <Typography className="text-sm sm:text-base mt-4">
              This Privacy Policy explains what information we collect, how we use it, and what rights you have in relation to it. By using our Site, you agree to the collection and use of information in accordance with this policy.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-white mb-2 sm:mb-3">
              1. Information We Collect
            </Typography>
            <Typography className="text-sm sm:text-base mb-4">
              We collect information that identifies, relates to, describes, references, is capable of being associated with, or could reasonably be linked, directly or indirectly, with a particular consumer or device.
            </Typography>
            
            <div className="space-y-4">
              <div>
                <Typography className="text-base sm:text-lg font-semibold text-green-400 mb-2">
                  A. Personal Information You Disclose to Us
                </Typography>
                <Typography className="text-sm sm:text-base mb-3">
                  We collect personal information that you voluntarily provide to us when you register on the Site, express an interest in obtaining information about us or our products and services, or otherwise contact us. This may include:
                </Typography>
                <ul className="list-disc list-inside space-y-2 ml-2 sm:ml-4">
                  <li className="text-sm sm:text-base">
                    <span className="font-semibold">Identity Data:</span> Name, username, or similar identifier.
                  </li>
                  <li className="text-sm sm:text-base">
                    <span className="font-semibold">Contact Data:</span> Email address, telephone number, mailing address.
                  </li>
                  <li className="text-sm sm:text-base">
                    <span className="font-semibold">Financial Data:</span> If you purchase a subscription, we may collect data necessary to process your payment (credit card number, security code). Note: Payment data is typically stored by our payment processor (e.g., Stripe/PayPal), not directly by us.
                  </li>
                </ul>
              </div>

              <div>
                <Typography className="text-base sm:text-lg font-semibold text-green-400 mb-2">
                  B. Information Automatically Collected
                </Typography>
                <Typography className="text-sm sm:text-base mb-3">
                  We automatically collect certain information when you visit, use, or navigate the Site. This information does not reveal your specific identity (like your name or contact information) but may include device and usage information, such as:
                </Typography>
                <ul className="list-disc list-inside space-y-2 ml-2 sm:ml-4">
                  <li className="text-sm sm:text-base">
                    <span className="font-semibold">Log and Usage Data:</span> IP address, browser type, device settings, operating system, and date/time stamps.
                  </li>
                  <li className="text-sm sm:text-base">
                    <span className="font-semibold">Device Data:</span> Information about your computer, phone, tablet, or other device you use to access the Site.
                  </li>
                  <li className="text-sm sm:text-base">
                    <span className="font-semibold">Location Data:</span> General location data (such as city or country) inferred from your IP address.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-white mb-2 sm:mb-3">
              2. How We Use Your Information
            </Typography>
            <Typography className="text-sm sm:text-base mb-3">
              We use personal information collected via our Site for a variety of business purposes described below:
            </Typography>
            <ul className="list-disc list-inside space-y-2 ml-2 sm:ml-4">
              <li className="text-sm sm:text-base">
                <span className="font-semibold">To provide and manage your account:</span> Creating your login, managing access, and verifying identity.
              </li>
              <li className="text-sm sm:text-base">
                <span className="font-semibold">To process payments:</span> Handling orders, subscriptions, and billing.
              </li>
              <li className="text-sm sm:text-base">
                <span className="font-semibold">To improve our services:</span> Analyzing usage patterns to improve Tickerbooster's functionality and user experience.
              </li>
              <li className="text-sm sm:text-base">
                <span className="font-semibold">To send administrative information:</span> Sending you product, service, and new feature information and/or information about changes to our terms, conditions, and policies.
              </li>
              <li className="text-sm sm:text-base">
                <span className="font-semibold">To protect our Services:</span> For fraud monitoring and prevention.
              </li>
            </ul>
          </section>

          <section className="bg-blue-900/20 border border-blue-500/50 rounded-lg p-4 sm:p-6">
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-tickerGreen mb-2 sm:mb-3">
              3. Sharing Your Information
            </Typography>
            <Typography className="text-sm sm:text-base mb-3">
              We only share information with your consent, to comply with laws, to provide you with services, to protect your rights, or to fulfill business obligations. We may process or share your data that we hold based on the following legal basis:
            </Typography>
            <div className="space-y-3">
              <div>
                <Typography className="text-sm sm:text-base font-semibold">Service Providers:</Typography>
                <Typography className="text-sm sm:text-base">
                  We may share your data with third-party vendors, service providers, contractors, or agents who perform services for us (e.g., payment processing, data analysis, email delivery, hosting services).
                </Typography>
              </div>
              <div>
                <Typography className="text-sm sm:text-base font-semibold">Business Transfers:</Typography>
                <Typography className="text-sm sm:text-base">
                  We may share or transfer your information in connection with, or during negotiations of, any merger, sale of company assets, financing, or acquisition of all or a portion of our business to another company.
                </Typography>
              </div>
              <div>
                <Typography className="text-sm sm:text-base font-semibold">Legal Obligations:</Typography>
                <Typography className="text-sm sm:text-base">
                  We may disclose your information where we are legally required to do so to comply with applicable law, governmental requests, a judicial proceeding, court order, or legal process.
                </Typography>
              </div>
            </div>
          </section>

          <section>
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-white mb-2 sm:mb-3">
              4. Cookies and Tracking Technologies
            </Typography>
            <Typography className="text-sm sm:text-base mb-3">
              We use cookies and similar tracking technologies (like web beacons and pixels) to access or store information.
            </Typography>
            <ul className="list-disc list-inside space-y-2 ml-2 sm:ml-4 mb-3">
              <li className="text-sm sm:text-base">
                <span className="font-semibold">Essential Cookies:</span> Necessary for the website to function.
              </li>
              <li className="text-sm sm:text-base">
                <span className="font-semibold">Analytics Cookies:</span> Help us understand how visitors interact with the website (e.g., Google Analytics).
              </li>
            </ul>
            <Typography className="text-sm sm:text-base">
              You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our Site.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-white mb-2 sm:mb-3">
              5. Third-Party Websites
            </Typography>
            <Typography className="text-sm sm:text-base">
              Tickerbooster.com may contain links to other websites that are not operated by us. If you click on a third-party link, you will be directed to that third party's site. We have no control over and assume no responsibility for the content, privacy policies, or practices of any third-party sites or services.
            </Typography>
          </section>

          <section className="bg-purple-900/20 border border-purple-500/50 rounded-lg p-4 sm:p-6">
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-purple-400 mb-2 sm:mb-3">
              6. Data Security
            </Typography>
            <Typography className="text-sm sm:text-base">
              We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, please also remember that we cannot guarantee that the internet itself is 100% secure. Although we will do our best to protect your personal information, transmission of personal information to and from our Site is at your own risk.
            </Typography>
          </section>

          <section className="rounded-lg p-4 sm:p-6" style={{ backgroundColor: 'rgba(0, 56, 223, 0.1)', border: '1px solid rgba(0, 56, 223, 0.3)' }}>
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold mb-2 sm:mb-3" style={{ color: '#5EC222' }}>
              7. Your Privacy Rights
            </Typography>
            <Typography className="text-sm sm:text-base mb-3">
              Depending on your location (e.g., if you are a resident of the European Economic Area (EEA), UK, or California), you may have certain rights regarding your personal information, including:
            </Typography>
            <ul className="list-disc list-inside space-y-2 ml-2 sm:ml-4 mb-3">
              <li className="text-sm sm:text-base">
                <span className="font-semibold">The right to access:</span> You can ask for copies of your personal data.
              </li>
              <li className="text-sm sm:text-base">
                <span className="font-semibold">The right to rectification:</span> You can ask us to correct inaccurate information.
              </li>
              <li className="text-sm sm:text-base">
                <span className="font-semibold">The right to erasure:</span> You can ask us to delete your personal data ("Right to be Forgotten").
              </li>
              <li className="text-sm sm:text-base">
                <span className="font-semibold">The right to restrict processing:</span> You can ask us to limit the way we use your data.
              </li>
            </ul>
            <Typography className="text-sm sm:text-base">
              To exercise these rights, please contact us at the email provided below.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-white mb-2 sm:mb-3">
              8. Updates to This Policy
            </Typography>
            <Typography className="text-sm sm:text-base">
              We may update this privacy policy from time to time. The updated version will be indicated by an updated "Revised" date and the updated version will be effective as soon as it is accessible. We encourage you to review this privacy policy frequently to be informed of how we are protecting your information.
            </Typography>
          </section>

          <section>
            <Typography variant="h2" className="text-xl sm:text-2xl font-semibold text-white mb-2 sm:mb-3">
              9. Contact Us
            </Typography>
            <Typography className="text-sm sm:text-base">
              If you have questions or comments about this policy, please contact us through our official communication channels listed in the footer.
            </Typography>
          </section>
        </div>

        <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-gray-700 text-center">
          <Typography className="text-xs sm:text-sm text-gray-500">
            By using Tickerbooster.com, you acknowledge that you have read and understood this Privacy Policy.
          </Typography>
        </div>
      </main>

      <Footer />
    </div>
  );
}
