const notificationService = require('../src/services/notificationService');

describe('notificationService', () => {
  beforeEach(() => {
    notificationService.clear();
  });

  it('create deve gerar id, status sent e createdAt', () => {
    const n = notificationService.create({
      orderId: 'o1',
      customerEmail: 'x@y.com',
      type: 'order_created',
      message: 'ok'
    });

    expect(n.id).toMatch(/^notif-/);
    expect(n.status).toBe('sent');
    expect(new Date(n.createdAt).toString()).not.toBe('Invalid Date');
  });

  it('getAll deve retornar uma cópia da lista', () => {
    notificationService.create({ orderId: 'o1', customerEmail: 'x@y.com', type: 't', message: 'm' });
    const lista = notificationService.getAll();
    lista.length = 0;

    expect(notificationService.getAll()).toHaveLength(1);
  });

  it('getByOrderId deve filtrar pelo pedido', () => {
    notificationService.create({ orderId: 'o1', customerEmail: 'x@y.com', type: 't', message: 'm' });
    notificationService.create({ orderId: 'o2', customerEmail: 'x@y.com', type: 't', message: 'm' });

    expect(notificationService.getByOrderId('o2')).toHaveLength(1);
    expect(notificationService.getByOrderId('inexistente')).toHaveLength(0);
  });

  it('clear deve esvaziar a lista', () => {
    notificationService.create({ orderId: 'o1', customerEmail: 'x@y.com', type: 't', message: 'm' });
    notificationService.clear();

    expect(notificationService.getAll()).toHaveLength(0);
  });
});
