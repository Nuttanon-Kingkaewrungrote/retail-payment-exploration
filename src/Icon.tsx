const paths = {
  Merchant:'M3 10v11h18V10M2 10l2-7h16l2 7q-2 4-5 0-2 4-5 0-2 4-5 0-3 4-5 0M9 21v-6h6v6',
  Customer:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
  Delivery:'M2 17V5h12v12H8M14 9h4l4 5v3h-2m-6 0h2m-14 0h2m4 1a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  calendar:'M3 5h18v16H3zM3 10h18M7 3v4m10-4v4',
  edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  qr:'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h4m0 4h-4m-3-1v1m7-8v1',
  box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 4l9 5',
  check:'M5 12l5 5L20 6',
  pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',
  activity:'M2 12h5l3-8 4 16 3-8h5',
  tune:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
}
export function Icon({name}:{name:keyof typeof paths}) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
