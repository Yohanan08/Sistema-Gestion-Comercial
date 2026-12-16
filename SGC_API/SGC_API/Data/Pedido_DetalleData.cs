using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Pedido_DetalleData
    {
        // 1. REGISTRAR DETALLE DE PEDIDO
        public static bool registrarPedidoDetalle(Pedido_Detalle oDetalle)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_pedido_detalle_registrar {oDetalle.id_pedido}, {oDetalle.id_producto}, {oDetalle.cantidad}";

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

        // 2. ACTUALIZAR DETALLE DE PEDIDO
        public static bool actualizarPedidoDetalle(Pedido_Detalle oDetalle)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_pedido_detalle_actualizar {oDetalle.id_detalle}, {oDetalle.id_pedido}, {oDetalle.id_producto}, {oDetalle.cantidad}";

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

        // 3. ELIMINAR DETALLE DE PEDIDO
        public static bool eliminarPedidoDetalle(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_pedido_detalle_eliminar {id}";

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

        // 4. LISTAR DETALLES DE PEDIDOS
        public static List<Pedido_Detalle> Listar()
        {
            List<Pedido_Detalle> oLista = new List<Pedido_Detalle>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_pedido_detalle_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Pedido_Detalle()
                    {
                        id_detalle = Convert.ToInt32(dr["id_detalle"]),
                        id_pedido = Convert.ToInt32(dr["id_pedido"]),
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        cantidad = Convert.ToInt32(dr["cantidad"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER DETALLE POR ID
        public static List<Pedido_Detalle> Obtener(int id)
        {
            List<Pedido_Detalle> oLista = new List<Pedido_Detalle>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_pedido_detalle_consultar @id_detalle = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Pedido_Detalle()
                    {
                        id_detalle = Convert.ToInt32(dr["id_detalle"]),
                        id_pedido = Convert.ToInt32(dr["id_pedido"]),
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        cantidad = Convert.ToInt32(dr["cantidad"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}