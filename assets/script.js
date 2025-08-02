jQuery(document).ready(function ($) {
    $('#psc-search').on('click', function (e) {
        e.preventDefault(); // ✅ Prevent page reload

        let postcode = $('#psc-postcode').val().trim();

        $.ajax({
            url: psc_ajax.ajax_url,
            method: 'POST',
            data: {
                action: 'psc_search_postcode',
                nonce: psc_ajax.nonce,
                postcode: postcode
            },
            success: function (res) {
                if (res.success) {
                    const data = res.data;
                    $('#psc-result').html(`
                        <strong>Postcode:</strong> ${data.postcode}<br>
                        <strong>Distric:</strong> ${data.district || 'Not Available'}<br> <!-- Added fallback for undefined 'region' -->
                        <strong>Region:</strong> ${data.region || 'Not Available'}<br>
                        <label><input type="radio" name="psc_shipping_option" value="${data.economy}" checked> Economy (£${data.economy || '80'})</label><br> <!-- Fallback for economy if undefined -->
                        <label><input type="radio" name="psc_shipping_option" 
                        value="${data.premium}" > Premium (£${data.premium || '90'})</label><br> <!-- Fallback for premium if undefined -->
                    `);

                    $('input[name="psc_shipping_option"]').on('change', function () {
                        const selected = $(this).val();
                        $.ajax({
                            url: psc_ajax.ajax_url,
                            method: 'POST',
                            data: {
                                action: 'psc_apply_shipping_charge',
                                nonce: psc_ajax.nonce,
                                charge: selected
                            },
                            success: function () {
                                $('body').trigger('update_checkout'); // ✅ Just trigger update
                                // ❌ location.reload(); // remove this to prevent reset
                            }
                        });
                    });

                    // Trigger apply on default selection
                    $('input[name="psc_shipping_option"]:checked').trigger('change');
                } else {
                    $('#psc-result').html('<p style="color:red;">' + res.data + '</p>');
                }
            }
        });
    });
});
