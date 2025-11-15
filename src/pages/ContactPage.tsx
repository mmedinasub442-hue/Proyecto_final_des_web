import { Phone, Mail, Facebook, MessageCircle } from 'lucide-react';

export function ContactPage() {
  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">Contacto</h1>

      <div className="space-y-4 text-gray-700">

        {/* Teléfono */}
        <div className="flex items-center space-x-3">
          <Phone size={20} className="text-red-600" />
          <span>Tel: 7760-8350</span>
        </div>

        {/* WhatsApp */}
        <div className="flex items-center space-x-3">
          <MessageCircle size={20} className="text-green-600" />
          <span>WhatsApp: +502 4464-0892</span>
        </div>

        {/* Correo */}
        <div className="flex items-center space-x-3">
          <Mail size={20} className="text-blue-600" />
          <span>Email: trxmotors.admon@gmail.com</span>
        </div>

        {/* Facebook */}
        <div className="flex items-center space-x-3">
          <Facebook size={20} className="text-blue-700" />
          <a
            href="https://www.facebook.com/profile.php?id=61581973122165"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-700 hover:underline"
          >
            Página de Facebook
          </a>
        </div>

      </div>
    </div>
  );
}
