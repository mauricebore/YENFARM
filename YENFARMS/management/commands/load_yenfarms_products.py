from django.core.management.base import BaseCommand
from oscar.core.loading import get_model

Product = get_model('catalogue', 'Product')
ProductClass = get_model('catalogue', 'ProductClass')
Category = get_model('catalogue', 'Category')
Partner = get_model('partner', 'Partner')
StockRecord = get_model('partner', 'StockRecord')

class Command(BaseCommand):
    help = 'Load YENFARMS sample products'
    
    def handle(self, *args, **options):
        self.stdout.write('Loading YENFARMS products...')
        
        # Create product classes
        equipment_class, _ = ProductClass.objects.get_or_create(
            name='Equipment',
            requires_shipping=True
        )
        
        disinfectant_class, _ = ProductClass.objects.get_or_create(
            name='Disinfectant',
            requires_shipping=True
        )
        
        self.stdout.write('✓ Product classes created')
        
        # Create categories
        equipment_cat = Category.add_root(name='Equipment')
        disinfectant_cat = Category.add_root(name='Disinfectant')
        
        self.stdout.write('✓ Categories created')
        
        # Create partner
        partner, _ = Partner.objects.get_or_create(
            name='YENFARMS',
            code='yenfarms'
        )
        
        self.stdout.write('✓ Partner created')
        
        # Sample products
        # Sample products - EXPANDED LIST
        products_data = [
            # Equipment
            {
                'title': '30 cell paper egg crate',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '5.00',
            },
            {
                'title': '6 cell paper egg crate',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '3.50',
            },
            {
                'title': 'Infrared Red Gas brooder',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '800.00',
            },
            {
                'title': '15 Cell Egg Crate',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '4.50',
            },
            {
                'title': 'Automatic Water Drinker',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '45.00',
            },
            {
                'title': 'Chicken Feeder (Large)',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '65.00',
            },
            {
                'title': 'Poultry Cage System (10 birds)',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '450.00',
            },
            {
                'title': 'Digital Thermometer & Hygrometer',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '35.00',
            },
            {
                'title': 'Egg Incubator (48 eggs)',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '850.00',
            },
            {
                'title': 'Poultry Lighting System',
                'product_class': equipment_class,
                'category': equipment_cat,
                'price': '120.00',
            },
            # Disinfectants
            {
                'title': 'Agristeryl 5l',
                'product_class': disinfectant_class,
                'category': disinfectant_cat,
                'price': '600.00',
            },
            {
                'title': 'Patholyte Disinfectant (5l)',
                'product_class': disinfectant_class,
                'category': disinfectant_cat,
                'price': '215.00',
            },
            {
                'title': 'Virkon S Disinfectant (1kg)',
                'product_class': disinfectant_class,
                'category': disinfectant_cat,
                'price': '180.00',
            },
            {
                'title': 'Farm Guard Spray (500ml)',
                'product_class': disinfectant_class,
                'category': disinfectant_cat,
                'price': '45.00',
            },
        
        ]
        
        for product_data in products_data:
            product, created = Product.objects.get_or_create(
                title=product_data['title'],
                product_class=product_data['product_class'],
                defaults={'structure': Product.STANDALONE}
            )
            
            product.categories.add(product_data['category'])
            
            StockRecord.objects.get_or_create(
                product=product,
                partner=partner,
                defaults={
                    'partner_sku': product.title.lower().replace(' ', '-'),
                    'price': product_data['price'],
                    'num_in_stock': 100,
                }
            )
            
            if created:
                self.stdout.write(
                    self.style.SUCCESS(f'  ✓ Created: {product.title}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'  - Already exists: {product.title}')
                )
        
        self.stdout.write(self.style.SUCCESS('\n✅ Successfully loaded YENFARMS products!'))