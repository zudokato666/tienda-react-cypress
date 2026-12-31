import { tienda } from '../../data/tienda';
export default function PrivacyPolicy() {
  return (
    <div className="policy-page">
      <div className="catalog-hero">
        <h1>Política de Tratamiento de Datos Personales</h1>
        <p>{tienda.nombre} — Última actualización: {new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long' })}</p>
      </div>

      <div className="policy-body">
        <p>
          En cumplimiento de la <strong>Ley 1581 de 2012</strong>, el <strong>Decreto 1377 de 2013</strong> y
          demás normas que las modifiquen o complementen en materia de protección de datos
          personales en Colombia, {tienda.nombre} pone a disposición de sus usuarios y clientes la
          presente Política de Tratamiento de Datos Personales.
        </p>

        <h2>1. Responsable del tratamiento</h2>
        <p>
          <strong>{tienda.nombre}</strong> (en adelante, "el Responsable"), como responsable del
          tratamiento de los datos personales recolectados a través de este sitio web, actuando
          como comerciante de tecnología y accesorios móviles.
        </p>
        <p style={{ color: 'var(--ink-faint)', fontSize: 13 }}>
          [Completar con: nombre o razón social completa, NIT si aplica, dirección física,
          correo electrónico de contacto y teléfono de la empresa antes de publicar este sitio.]
        </p>

        <h2>2. Finalidad del tratamiento</h2>
        <p>Los datos personales que recolectamos se usan exclusivamente para:</p>
        <ul>
          <li>Crear y administrar tu cuenta de usuario en la plataforma.</li>
          <li>Procesar, confirmar y hacer seguimiento a tus pedidos.</li>
          <li>Contactarte por WhatsApp, correo electrónico o teléfono para coordinar la compra, el envío o resolver dudas.</li>
          <li>Enviarte el código de verificación necesario para activar tu cuenta.</li>
          <li>Cumplir obligaciones legales, contables y fiscales asociadas a la actividad comercial.</li>
          <li>Mejorar la experiencia de compra y el funcionamiento del catálogo.</li>
        </ul>
        <p>No usamos tus datos para fines distintos a los aquí descritos, ni los vendemos a terceros.</p>

        <h2>3. Datos que recolectamos</h2>
        <p>Dependiendo de tu interacción con el sitio, podemos recolectar:</p>
        <ul>
          <li>Datos de identificación: nombre completo, correo electrónico, teléfono.</li>
          <li>Datos de la cuenta: contraseña (almacenada de forma cifrada, nunca en texto plano).</li>
          <li>Datos de tus pedidos: productos consultados o comprados, historial de compras.</li>
          <li>Datos técnicos básicos de navegación necesarios para el funcionamiento del sitio.</li>
        </ul>

        <h2>4. Derechos del titular de los datos</h2>
        <p>Como titular de tus datos personales, tienes derecho a:</p>
        <ul>
          <li><strong>Conocer, actualizar y rectificar</strong> tus datos personales frente al Responsable.</li>
          <li><strong>Solicitar prueba</strong> de la autorización otorgada para el tratamiento de tus datos.</li>
          <li><strong>Ser informado</strong>, previa solicitud, sobre el uso que se le ha dado a tus datos.</li>
          <li><strong>Revocar la autorización y/o solicitar la supresión</strong> de tus datos, cuando no exista un deber legal o contractual que lo impida.</li>
          <li><strong>Acceder de forma gratuita</strong> a tus datos personales que hayan sido objeto de tratamiento.</li>
          <li><strong>Presentar quejas</strong> ante la Superintendencia de Industria y Comercio (SIC) por infracciones a la ley de protección de datos.</li>
        </ul>

        <h2>5. Procedimiento para ejercer tus derechos</h2>
        <p>
          Puedes ejercer cualquiera de estos derechos escribiéndonos a través de WhatsApp al
          número de contacto de {tienda.nombre}, o al correo electrónico designado para este fin.
          Atenderemos tu solicitud dentro de los términos establecidos por la ley (15 días
          hábiles para consultas, 10 días hábiles para reclamos, prorrogables según la norma).
        </p>
        <p style={{ color: 'var(--ink-faint)', fontSize: 13 }}>
          [Completar con el correo electrónico específico destinado a solicitudes de habeas
          data antes de publicar este sitio.]
        </p>

        <h2>6. Seguridad de la información</h2>
        <p>
          {tienda.nombre} implementa medidas técnicas, humanas y administrativas razonables para
          proteger tus datos personales contra pérdida, uso indebido, acceso no autorizado o
          alteración, incluyendo cifrado de contraseñas, control de acceso por roles dentro de
          la plataforma, y conexión segura (HTTPS) en todo el sitio.
        </p>

        <h2>7. Vigencia</h2>
        <p>
          Esta política rige a partir de su publicación y permanecerá vigente mientras el
          Responsable continúe realizando tratamiento de datos personales, conforme a las
          finalidades aquí descritas. Cualquier cambio sustancial será informado oportunamente
          a los titulares.
        </p>

        <h2>8. Aceptación</h2>
        <p>
          Al crear una cuenta en {tienda.nombre}, el usuario declara que ha leído y acepta de manera
          libre, previa, expresa e informada esta Política de Tratamiento de Datos Personales,
          autorizando al Responsable a realizar el tratamiento de sus datos conforme a lo aquí
          establecido.
        </p>

        <div className="policy-disclaimer">
          <strong>Nota:</strong> este documento es un modelo base ajustado a la Ley 1581 de 2012
          y el Decreto 1377 de 2013. Antes de publicar el sitio, se recomienda que un abogado
          especializado en protección de datos lo revise y complete los datos específicos de la
          empresa (razón social, NIT, dirección, correo de contacto) marcados arriba.
        </div>
      </div>
    </div>
  );
}
