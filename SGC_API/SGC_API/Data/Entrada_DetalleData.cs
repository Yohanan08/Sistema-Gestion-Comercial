using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Entrada_DetalleData
    {
        // 1. REGISTRAR DETALLE DE ENTRADA DE INVENTARIO
        public static bool registrarEntradaDetalle(Entrada_Detalle oDetalle)
        {
            ConexionBD objEst = new ConexionBD();
            string fechaVenc = oDetalle.fecha_vencimiento.HasValue ? $"'{oDetalle.fecha_vencimiento.Value:yyyy-MM-dd}'" : "NULL";
            string sentencia = $"EXECUTE usp_entrada_detalle_registrar {oDetalle.id_entrada}, {oDetalle.id_producto}, {oDetalle.cantidad}, {fechaVenc}";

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

        // 2. ACTUALIZAR DETALLE DE ENTRADA DE INVENTARIO
        public static bool actualizarEntradaDetalle(Entrada_Detalle oDetalle)
        {
            ConexionBD objEst = new ConexionBD();
            string fechaVenc = oDetalle.fecha_vencimiento.HasValue ? $"'{oDetalle.fecha_vencimiento.Value:yyyy-MM-dd}'" : "NULL";
            string sentencia = $"EXECUTE usp_entrada_detalle_actualizar {oDetalle.id_detalle}, {oDetalle.id_entrada}, {oDetalle.id_producto}, {oDetalle.cantidad}, {fechaVenc}";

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

        // 3. ELIMINAR DETALLE DE ENTRADA
        public static bool eliminarEntradaDetalle(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_entrada_detalle_eliminar {id}";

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

        // 4. LISTAR DETALLES DE ENTRADAS
        public static List<Entrada_Detalle> Listar()
        {
            List<Entrada_Detalle> oLista = new List<Entrada_Detalle>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_entrada_detalle_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Entrada_Detalle()
                    {
                        id_detalle = Convert.ToInt32(dr["id_detalle"]),
                        id_entrada = Convert.ToInt32(dr["id_entrada"]),
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        cantidad = Convert.ToInt32(dr["cantidad"]),
                        fecha_vencimiento = dr["fecha_vencimiento"] != DBNull.Value ? Convert.ToDateTime(dr["fecha_vencimiento"]) : (DateTime?)null
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER DETALLE POR ID
        public static List<Entrada_Detalle> Obtener(int id)
        {
            List<Entrada_Detalle> oLista = new List<Entrada_Detalle>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_entrada_detalle_consultar @id_detalle = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Entrada_Detalle()
                    {
                        id_detalle = Convert.ToInt32(dr["id_detalle"]),
                        id_entrada = Convert.ToInt32(dr["id_entrada"]),
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        cantidad = Convert.ToInt32(dr["cantidad"]),
                        fecha_vencimiento = dr["fecha_vencimiento"] != DBNull.Value ? Convert.ToDateTime(dr["fecha_vencimiento"]) : (DateTime?)null
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}