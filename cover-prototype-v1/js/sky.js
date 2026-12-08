/* 별자리 데이터: 프로젝트를 projects 에 한 줄 추가하면 표지에 별이 하나 늘어난다 */
window.Cover = {};
Cover.projects = [
  { name: '우리사이', color: '217,198,255' },
  { name: '올리브영 오늘드림', color: '213,239,132' },
  { name: 'BODY LOG', color: '159,225,214' },
  { name: '구르미', color: '255,204,188' },
  { name: 'Nuvi', color: '182,214,255' },
];
Cover.polaris = [500, 40];
/* order: 프로젝트가 채워지는 순서. lines 의 -1 은 북극성. guide: 북극성을 가리키는 별 */
Cover.constellations = [
  { name: 'Big Dipper', guide: 5, order: [1, 2, 3, 4, 6, 0, 5],
    stars: [[75, 310], [165, 255], [255, 270], [335, 310], [455, 300], [475, 185], [345, 205]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { name: 'Little Dipper', order: [0, 1, 2, 3, 4, 5],
    stars: [[555, -25], [630, -60], [715, -70], [735, -135], [835, -140], [815, -72]],
    lines: [[-1, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]] },
  { name: 'Cassiopeia', guide: 4, order: [4, 3, 2, 1, 0],
    stars: [[95, -60], [160, -135], [235, -85], [300, -170], [380, -125]],
    lines: [[4, 3], [3, 2], [2, 1], [1, 0]] },
  { name: 'Cepheus', guide: 0, order: [0, 1, 2, 3, 4],
    stars: [[870, 40], [975, 15], [1000, 125], [895, 145], [960, -60]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 1]] },
];
/* 프로젝트 수 → 화면에 켤 별자리와 별. 5개를 넘는 몫은 미리보기용 빈 별이다 */
Cover.build = count => {
  let left = count, index = 0;
  return Cover.constellations.map((c, i) => {
    const used = Math.min(left, c.order.length);
    left -= used;
    const stars = c.stars.map(point => ({ point, project: null }));
    c.order.slice(0, used).forEach(at => {
      stars[at].project = Cover.projects[index] || { name: '', color: '205,224,255' };
      stars[at].index = index++;
    });
    return { ...c, stars, active: i === 0 || used > 0 };
  });
};
