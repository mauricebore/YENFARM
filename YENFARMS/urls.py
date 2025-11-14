
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.apps import apps
from YENFARMS.views import IndexView, CatalogueView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('i18n/', include('django.conf.urls.i18n')),
    
    # Custom homepage
    path('', IndexView.as_view(), name='home'),
    
    # Custom catalogue page
    path('catalogue/', CatalogueView.as_view(), name='catalogue'),
    
    # Oscar URLs
    path('', include(apps.get_app_config('oscar').urls[0])),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
