-- CançoNet v63. Consulta de lectura per a la persona que administra el joc.
-- Requereix public.user_events amb event_type, created_at i extra.
-- Compta inicis en 14 dies naturals de Madrid, incloent-hi avui.
-- No identifica jugadors. Diverses partides d'una persona compten per separat.
-- Sense origen inclou versions antigues i entrades sense atribució.
WITH esdeveniments AS (
  SELECT (created_at AT TIME ZONE 'Europe/Madrid')::date AS dia,
         to_jsonb(extra) #>> '{}' AS dades
  FROM public.user_events
  WHERE event_type = 'start_game'
    AND created_at >= (((now() AT TIME ZONE 'Europe/Madrid')::date - 13)::timestamp AT TIME ZONE 'Europe/Madrid')
    AND created_at <= now()
), canals AS (
  SELECT dia, coalesce(substring(dades FROM '"origen"\s*:\s*"(instagram|tiktok|compartit|joc)"'), 'sense atribució') AS canal,
         coalesce(dades ~ '"via_repte"\s*:\s*true',false) AS des_del_repte
  FROM esdeveniments
)
SELECT dia, canal, count(*) AS inicis, count(*) FILTER (WHERE des_del_repte) AS via_repte_expres
FROM canals GROUP BY dia, canal ORDER BY dia DESC, canal;
