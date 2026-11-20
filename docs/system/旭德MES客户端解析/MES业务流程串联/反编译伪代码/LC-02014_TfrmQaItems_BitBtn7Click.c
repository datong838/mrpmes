
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn7Click(int param_1,undefined4 param_2,undefined4 param_3)

{
  undefined4 uVar1;
  int iVar2;
  undefined2 extraout_var;
  undefined4 *in_FS_OFFSET;
  undefined *puVar3;
  undefined4 uVar4;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_005ad188;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uVar4 = 0;
  FUN_00451a88(*(undefined4 *)(param_1 + 0x470),&uStack_10,param_3,&UNK_005ad19c);
  FUN_004095b4(uStack_10,&uStack_c);
  uVar1 = uStack_c;
  puVar3 = &UNK_005ad1bc;
  FUN_00404c0c(&uStack_8,3);
  iVar2 = FUN_0044ab1c(uStack_8,2,CONCAT22(extraout_var,_UNK_005ad1c8),puVar3);
  if (iVar2 == 6) {
    FUN_00404894(param_1 + 0x4c0);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x470),0);
  }
  *in_FS_OFFSET = uVar1;
  FUN_00404894(&uStack_10,uVar1,uVar4,&UNK_005ad18f);
  FUN_004048b8(&uStack_c,2);
  return;
}

