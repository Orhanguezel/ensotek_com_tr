import { Link } from '@/i18n/navigation';
import { relatedPages } from '@/lib/relatedPages';
import type { Topic } from '@/lib/relatedPages';

const copy = {
  references: ['Müşteri listesini incelerken kulenin sahaya nasıl yerleştirildiğini görmek için uygulama fotoğraflarına bakabilirsiniz.', 'Explore installation photos alongside the customer list to see how towers fit into different sites.'],
  gallery: ['Kuleleri karşılaştırırken hava girişlerinin çevresindeki boşluğu, boru bağlantılarını ve bakım erişimini göz önünde bulundurun.', 'When comparing installations, check the clearance around air inlets, pipe connections and access for maintenance.'],
  contact: ['Teknik değerlendirme için su debisini, giriş ve çıkış sıcaklıklarını ve tesisin bulunduğu şehri mesajınıza ekleyin.', 'For a technical review, include the water flow rate, inlet and outlet temperatures and site location in your message.'],
  calculator: ['Hesaplanan ısı yükü ön seçim içindir. Model seçerken tasarım yaş termometre sıcaklığı ve saha koşullarını da değerlendirin.', 'Use the estimated heat load for initial sizing. Check the design wet-bulb temperature and site conditions before choosing a model.'],
  guide: ['Debi ve su sıcaklıklarını biliyorsanız tesisinizin yaklaşık ısı yükünü hesaplayabilirsiniz.', 'Use your water flow rate and temperatures to estimate the heat load for your installation.'],
  data: ['Topladığınız değerlerle ısı yükünü hesaplayın ve sonucu teknik değerlendirme için paylaşın.', 'Estimate the heat load with the values you collected and share the result for technical review.'],
  tower: ['Model seçmeden önce su debisini, giriş ve çıkış sıcaklıklarını ve tesisin bulunduğu ildeki yaş termometre değerini belirleyin.', 'Before choosing a model, settle the water flow rate, inlet and outlet temperatures and the design wet-bulb temperature of your site.'],
  part: ['Parçanın doğru seçilmesi için kulenin modelini, mevcut parçanın ölçüsünü ve su sıcaklığını bildirin.', 'To match the right part, tell us the tower model, the dimensions of the existing part and the water temperature.'],
  products: ['Model seçimi için kapasite ihtiyacını ve yerleşim alanını birlikte değerlendirin.', 'Consider both the required capacity and available installation space when comparing models.'],
};

export function RelatedPages({ topic, locale }: { topic: Topic; locale: string }) {
  return (
    <nav aria-label={locale === 'en' ? 'Related pages' : 'İlgili sayfalar'} className="mx-auto max-w-7xl px-6 pb-16 lg:px-8">
      <p className="max-w-3xl border-t border-(--color-border) pt-6 leading-relaxed text-(--color-text-secondary)">{copy[topic][locale === 'en' ? 1 : 0]}</p>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
        {relatedPages(topic, locale).map(item => (
          <Link key={item.label} locale={locale} className="text-sm font-semibold text-(--color-accent) underline underline-offset-4"
            href={'slug' in item ? { pathname: item.path, params: { slug: item.slug } } : item.path}>
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
