// Self-contained Vercel function: world events from GDELT GEO API. The client shows sample events if this fails.
const cat = (t: string) => /attack|explos|blast|strike|missile/i.test(t) ? 'Explosions' : /elect|vote|poll/i.test(t) ? 'Elections' : /protest|rally/i.test(t) ? 'Protests' : /talks|summit|diplom|treaty|minister/i.test(t) ? 'Diplomacy' : /war|conflict|military|troops/i.test(t) ? 'Conflict' : 'Strategic';
export default async function handler(_req: any, res: any) {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  try {
    const u = 'https://api.gdeltproject.org/api/v2/geo/geo?query=' + encodeURIComponent('(conflict OR protest OR election OR summit OR attack)') + '&mode=pointdata&format=geojson&timespan=1d';
    const j = await (await fetch(u)).json();
    const out = (j.features || []).slice(0, 60).map((x: any) => {
      const txt = String(x.properties?.html || x.properties?.name || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const name = String(x.properties?.name || '');
      return { cat: cat(txt), country: name.split(',').pop()?.trim() || '', city: name.split(',')[0], text: txt.slice(0, 120), lat: x.geometry.coordinates[1], lon: x.geometry.coordinates[0], t: new Date().toISOString().slice(11, 16) };
    });
    res.status(200).json(out);
  } catch (e) { res.status(502).json({ error: String(e) }); }
}
