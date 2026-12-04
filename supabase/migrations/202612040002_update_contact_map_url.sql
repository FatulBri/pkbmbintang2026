update public.site_content
set isi = isi || jsonb_build_object(
  'peta_url', 'https://maps.app.goo.gl/8GUhr7LUPTKa39DP7'
)
where kunci = 'kontak';
