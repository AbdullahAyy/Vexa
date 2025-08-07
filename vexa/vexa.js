(function ($) {
    $.fn.Vexa = function (options) {
        var settings = $.extend({
            components: {}
        }, options);

        function loadComponent(file, $element, attrs) {
            return fetch(file + '.vex.html')
                .then(response => {
                    if (!response.ok) throw new Error('VEX dosyası bulunamadı: ' + file);
                    return response.text();
                })
                .then(template => {
                    Object.entries(attrs).forEach(([key, value]) => {
                        const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
                        template = template.replace(regex, value);
                    });

                    // HTML içeriğini bir jQuery objesine çeviriyoruz
                    const $template = $('<div>' + template + '</div>').children();
                    $element.replaceWith($template);
                })
                .catch(err => {
                    console.error('Vexa Plugin Hatası:', err);
                    $element.html('<div style="color:red;">Yükleme hatası: ' + file + '</div>');
                });
        }

        return this.each(function () {
            var $root = $(this);

            // Vex- prefix'li tüm custom tag'leri bul
            $root.find('*').addBack().each(function () {
                var $el = $(this);
                var tag = $el.prop('tagName');

                if (tag.startsWith('VEX-')) {
                    var componentName = tag.toLowerCase(); // örnek: vex-button
                    var baseName = componentName.replace('vex-', '');

                    // HTML attributes'i al (data- içerenler)
                    var attrs = {};
                    $.each(this.attributes, function () {
                        if (this.specified && this.name.startsWith('data-')) {
                            attrs[this.name.slice(5)] = this.value;
                        }
                    });

                    var file = settings.components[capitalize(baseName)]
                        ? settings.components[capitalize(baseName)]
                        : 'components/' + baseName;

                    loadComponent(file, $el, attrs);
                }
            });
        });

        function capitalize(str) {
            return str.charAt(0).toUpperCase() + str.slice(1);
        }
    };
})(jQuery);
