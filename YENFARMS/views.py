from django.views.generic import TemplateView, ListView
from oscar.apps.catalogue.models import Product

class IndexView(TemplateView):
    template_name = 'oscar/index.html'
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        # Get featured products for homepage
        context['featured_products'] = Product.objects.browsable().order_by('-date_created')[:6]
        return context


class CatalogueView(ListView):
    """
    Browse all products
    """
    template_name = 'oscar/catalogue/browse.html'
    context_object_name = 'products'
    paginate_by = 20
    
    def get_queryset(self):
        return Product.objects.browsable().base_queryset()
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['summary'] = 'All Products'
        return context
