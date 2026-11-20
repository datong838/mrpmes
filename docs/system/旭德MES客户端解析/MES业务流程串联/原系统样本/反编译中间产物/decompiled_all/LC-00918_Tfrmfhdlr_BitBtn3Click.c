
void BitBtn3Click(undefined4 param_1)

{
  undefined *puVar1;
  undefined4 uVar2;
  
  puVar1 = PTR_DAT_00a7df00;
  FUN_004becd8(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0xf8));
  (**(code **)(**(int **)(*(int *)puVar1 + 0xf8) + 0x268))
            (*(int **)(*(int *)puVar1 + 0xf8),*(undefined4 *)(*(int *)puVar1 + 0x58));
  FUN_004dc880(*(undefined4 *)(*(int *)puVar1 + 0xf8),1);
  FUN_004dc7d8(*(undefined4 *)(*(int *)puVar1 + 0xf8),
               L"select pubbmxx.bmmc,pubbmxx.bmdm,pubygxx.ygxm,pubbmxx.bmxz from ( pubbmxx left join pubygxx on pubygxx.ygdm=pubbmxx.bmfzr) "
              );
  FUN_004beccc(*(undefined4 *)(*(int *)puVar1 + 0xf8));
  FUN_004bc290(*(undefined4 *)(*(int *)puVar1 + 0xfc),*(undefined4 *)(*(int *)puVar1 + 0xf8));
  uVar2 = FUN_0046a8f4(PTR_PTR_0084c4f0,1,param_1);
  *(undefined4 *)PTR_DAT_00a7e1fc = uVar2;
  FUN_0046b72c(*(undefined4 *)PTR_DAT_00a7e1fc,0);
  FUN_00451ab8(*(undefined4 *)(*(int *)PTR_DAT_00a7e1fc + 0x300),&UNK_005e2a08);
  (**(code **)(**(int **)PTR_DAT_00a7e1fc + 0xe8))();
  return;
}

