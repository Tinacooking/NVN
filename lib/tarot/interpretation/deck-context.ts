export const TAROT_DECK_CONTEXT: Record<string, { tradition: string; lens: string; suitNotes: string; caution: string }> = {
  'rider-waite': {
    tradition: 'Rider-Waite-Smith (RWS): hệ biểu tượng hiện đại phổ biến, hình ảnh kể chuyện rõ ràng, chú trọng hành trình tâm lý và lựa chọn thực tế.',
    lens: 'Đọc theo biểu tượng trực quan, hành động/năng lượng của nhân vật, bối cảnh trong hình, và thông điệp tâm lý-thực hành dễ áp dụng.',
    suitNotes: 'Gậy: hành động/đam mê. Cốc: cảm xúc/mối quan hệ. Kiếm: tư duy/xung đột/giao tiếp. Tiền: vật chất/công việc/ổn định. Ẩn Chính là các bài học lớn.',
    caution: 'Không áp dụng cách đọc thuần Marseille tối giản hay biểu tượng cung đình Visconti nếu không có trong dữ liệu lá.',
  },
  'marseille': {
    tradition: 'Tarot de Marseille (TdM): truyền thống Pháp cổ điển, nhấn mạnh số học, cấu trúc bộ, hướng nhìn, màu sắc và tương tác giữa các lá; Minor Arcana pip cards thường đọc theo số + chất suit.',
    lens: 'Đọc theo cấu trúc, số lượng, hướng chuyển động, cân bằng/thiếu hụt, và ý nghĩa cổ điển của suit; tránh gán câu chuyện RWS quá cụ thể khi lá pip tối giản.',
    suitNotes: 'Bâtons/Gậy: năng lượng/sáng tạo/công việc. Coupes/Cốc: cảm xúc/tình cảm. Épées/Kiếm: lý trí/căng thẳng/quyết định. Deniers/Tiền: vật chất/tiền bạc/thực tế.',
    caution: 'Với pip cards TdM, ưu tiên số học và chất suit hơn là diễn giải cảnh vẽ RWS.',
  },
  'sola-busca': {
    tradition: 'Sola Busca: bộ tarot Ý thế kỷ 15, nổi bật với nhân vật lịch sử/chiến binh/thần thoại, cảm giác kể chuyện, chiến lược, đạo đức và hậu quả hành động.',
    lens: 'Đọc như một mẩu chuyện: nhân vật đang làm gì, động cơ, xung đột, quyền lực, bài học đạo đức và hệ quả; liên hệ hành vi cụ thể của người hỏi.',
    suitNotes: 'Gậy: ý chí/chiến dịch. Cốc: giá trị/cảm xúc/lòng trung thành. Kiếm: xung đột/quyết đoán/trí tuệ chiến lược. Tiền: tài nguyên/địa vị/kết quả vật chất.',
    caution: 'Không biến mọi lá thành thông điệp RWS chung chung; giữ sắc thái kể chuyện/cổ điển của Sola Busca.',
  },
  'visconti-sforza': {
    tradition: 'Visconti-Sforza: tarot cung đình Milan thế kỷ 15, mang tính biểu tượng quý tộc, nghi lễ, phẩm giá, trật tự xã hội và tinh thần Phục Hưng.',
    lens: 'Đọc theo biểu tượng cung đình, phẩm chất nội tại, vai trò, trách nhiệm, vẻ đẹp/nghi lễ, và bài học về sự trưởng thành hay kiềm chế.',
    suitNotes: 'Gậy: quyền lực/hành động. Cốc: tình cảm/ban ân. Kiếm: phán đoán/xung đột. Tiền: tài sản/địa vị/sự bền vững.',
    caution: 'Tránh diễn giải quá hiện đại; giữ giọng điềm đạm, biểu tượng và sắc thái lịch sử.',
  },
};
