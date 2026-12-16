using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class PedidoData
    {
        // 1. REGISTRAR PEDIDO
        public static bool registrarPedido(Pedido oPedido)
        {
            ConexionBD objEst = new ConexionBD();
            string aprobadoPor = oPedido.aprobado_por.HasValue ? oPedido.aprobado_por.Value.ToString() : "NULL";
            string fechaAprob = oPedido.fecha_aprobacion.HasValue ? $"'{oPedido.fecha_aprobacion.Value:yyyy-MM-dd HH:mm:ss}'" : "NULL";

            string sentencia = $"EXECUTE usp_pedidos_registrar {oPedido.id_cotizacion}, {oPedido.id_cliente}, '{oPedido.estado}', {aprobadoPor}, NULL, {fechaAprob}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR PEDIDO
        public static bool actualizarPedido(Pedido oPedido)
        {
            ConexionBD objEst = new ConexionBD();
            string aprobadoPor = oPedido.aprobado_por.HasValue ? oPedido.aprobado_por.Value.ToString() : "NULL";
            string fechaAprob = oPedido.fecha_aprobacion.HasValue ? $"'{oPedido.fecha_aprobacion.Value:yyyy-MM-dd HH:mm:ss}'" : "NULL";

            string sentencia = $"EXECUTE usp_pedidos_actualizar {oPedido.id_pedido}, {oPedido.id_cotizacion}, {oPedido.id_cliente}, '{oPedido.estado}', {aprobadoPor}, NULL, {fechaAprob}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR PEDIDO
        public static bool eliminarPedido(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_pedidos_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR PEDIDOS
        public static List<Pedido> Listar()
        {
            List<Pedido> oLista = new List<Pedido>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_pedidos_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Pedido()
                    {
                        id_pedido = Convert.ToInt32(dr["id_pedido"]),
                        id_cotizacion = Convert.ToInt32(dr["id_cotizacion"]),
                        id_cliente = Convert.ToInt32(dr["id_cliente"]),
                        estado = dr["estado"].ToString(),
                        aprobado_por = dr["aprobado_por"] != DBNull.Value ? Convert.ToInt32(dr["aprobado_por"]) : (int?)null,
                        fecha_creacion = Convert.ToDateTime(dr["fecha_creacion"]),
                        fecha_aprobacion = dr["fecha_aprobacion"] != DBNull.Value ? Convert.ToDateTime(dr["fecha_aprobacion"]) : (DateTime?)null
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER PEDIDO POR ID
        public static List<Pedido> Obtener(int id)
        {
            List<Pedido> oLista = new List<Pedido>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_pedidos_consultar @id_pedido = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Pedido()
                    {
                        id_pedido = Convert.ToInt32(dr["id_pedido"]),
                        id_cotizacion = Convert.ToInt32(dr["id_cotizacion"]),
                        id_cliente = Convert.ToInt32(dr["id_cliente"]),
                        estado = dr["estado"].ToString(),
                        aprobado_por = dr["aprobado_por"] != DBNull.Value ? Convert.ToInt32(dr["aprobado_por"]) : (int?)null,
                        fecha_creacion = Convert.ToDateTime(dr["fecha_creacion"]),
                        fecha_aprobacion = dr["fecha_aprobacion"] != DBNull.Value ? Convert.ToDateTime(dr["fecha_aprobacion"]) : (DateTime?)null
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}